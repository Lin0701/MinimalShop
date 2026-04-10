using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FileAssetsController : ControllerBase
    {
        private readonly IApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public FileAssetsController(IApplicationDbContext context, IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        [HttpPost("upload")]
        public async Task<ActionResult<Guid>> Upload([FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest("檔案無效");

            var uploadsFolder = Path.Combine(_environment.WebRootPath, "uploads");
            if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);

            var fileId = Guid.NewGuid();
            var fileName = $"{fileId}{Path.GetExtension(file.FileName)}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var asset = new FileAsset
            {
                Id = fileId,
                FileName = fileName,
                OriginalFileName = file.FileName,
                FilePath = $"/uploads/{fileName}",
                ContentType = file.ContentType,
                FileSize = file.Length
            };

            _context.FileAssets.Add(asset);
            await _context.SaveChangesAsync();

            return Ok(new { id = asset.Id, url = asset.FilePath });
        }

        [HttpGet("{id}")]
        public async Task<ActionResult> GetById(Guid id)
        {
            var asset = await _context.FileAssets.FindAsync(id);
            if (asset == null) return NotFound();
            return Ok(new { id = asset.Id, url = asset.FilePath });
        }

        [HttpGet("{id}/preview")]
        public async Task<IActionResult> Preview(Guid id)
        {
            var asset = await _context.FileAssets.FindAsync(id);
            if (asset == null) return NotFound();

            var filePath = Path.Combine(_environment.WebRootPath, asset.FilePath.TrimStart('/'));
            if (!System.IO.File.Exists(filePath)) return NotFound();

            var fileBytes = await System.IO.File.ReadAllBytesAsync(filePath);
            return File(fileBytes, asset.ContentType);
        }
    }
}
