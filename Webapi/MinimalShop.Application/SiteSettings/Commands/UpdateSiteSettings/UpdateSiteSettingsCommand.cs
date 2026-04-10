using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.SiteSettings.Commands.UpdateSiteSettings
{
    public class HomeSectionUpdateDto
    {
        public Guid? Id { get; set; } // 新增：用於識別現有區塊
        public string Type { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string? Subtitle { get; set; }
        public Guid? ImageAssetId { get; set; }
        public string? Content { get; set; }
        public string? BtnText { get; set; }
        public bool IsVisible { get; set; }
        public int Order { get; set; }
        public string? ConfigurationJson { get; set; }
    }

    public class UpdateSiteSettingsCommand : IRequest<bool>
    {
        public string LogoText { get; set; } = "MINIMAL";
        public decimal FreeShippingThreshold { get; set; } = 1000;
        public decimal DefaultShippingFee { get; set; } = 100;
        public string? ContactEmail { get; set; }
        public string? ContactPhone { get; set; }
        public string? Announcement { get; set; }
        public List<HomeSectionUpdateDto> HomeSections { get; set; } = new();
    }

    public class UpdateSiteSettingsCommandHandler : IRequestHandler<UpdateSiteSettingsCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateSiteSettingsCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateSiteSettingsCommand request, CancellationToken cancellationToken)
        {
            var setting = await _context.SiteSettings
                .Include(s => s.HomeSections)
                .FirstOrDefaultAsync(cancellationToken);

            if (setting == null)
            {
                setting = new SiteSetting 
                { 
                    LogoText = request.LogoText,
                    FreeShippingThreshold = request.FreeShippingThreshold,
                    DefaultShippingFee = request.DefaultShippingFee,
                    ContactEmail = request.ContactEmail,
                    ContactPhone = request.ContactPhone,
                    Announcement = request.Announcement
                };
                _context.SiteSettings.Add(setting);
                await _context.SaveChangesAsync(cancellationToken);
            }
            else
            {
                setting.LogoText = request.LogoText;
                setting.FreeShippingThreshold = request.FreeShippingThreshold;
                setting.DefaultShippingFee = request.DefaultShippingFee;
                setting.ContactEmail = request.ContactEmail;
                setting.ContactPhone = request.ContactPhone;
                setting.Announcement = request.Announcement;
                setting.UpdatedAt = DateTime.UtcNow;
            }

            // --- 區塊同步邏輯 (Upsert) ---
            
            var existingSections = setting.HomeSections.ToList();
            var incomingIds = request.HomeSections.Where(x => x.Id.HasValue).Select(x => x.Id!.Value).ToList();

            // 1. 移除不在新列表中的舊區塊
            foreach (var oldSection in existingSections)
            {
                if (!incomingIds.Contains(oldSection.Id))
                {
                    _context.HomeSections.Remove(oldSection);
                }
            }

            // 2. 更新或新增
            foreach (var sectionDto in request.HomeSections)
            {
                if (sectionDto.Id.HasValue)
                {
                    // 更新現有
                    var existing = existingSections.FirstOrDefault(x => x.Id == sectionDto.Id.Value);
                    if (existing != null)
                    {
                        existing.Type = sectionDto.Type;
                        existing.Title = sectionDto.Title;
                        existing.Subtitle = sectionDto.Subtitle;
                        existing.ImageAssetId = sectionDto.ImageAssetId;
                        existing.Content = sectionDto.Content;
                        existing.BtnText = sectionDto.BtnText;
                        existing.IsVisible = sectionDto.IsVisible;
                        existing.Order = sectionDto.Order;
                        existing.ConfigurationJson = sectionDto.ConfigurationJson;
                        existing.UpdatedAt = DateTime.UtcNow;
                    }
                }
                else
                {
                    // 新增
                    setting.HomeSections.Add(new HomeSection
                    {
                        SiteSettingId = setting.Id,
                        Type = sectionDto.Type,
                        Title = sectionDto.Title,
                        Subtitle = sectionDto.Subtitle,
                        ImageAssetId = sectionDto.ImageAssetId,
                        Content = sectionDto.Content,
                        BtnText = sectionDto.BtnText,
                        IsVisible = sectionDto.IsVisible,
                        Order = sectionDto.Order,
                        ConfigurationJson = sectionDto.ConfigurationJson
                    });
                }
            }

            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
