using MinimalShop.Infrastructure;
using MinimalShop.Application;
using MinimalShop.Api.Middlewares;

var builder = WebApplication.CreateBuilder(args);

// 1. Add Services from Layers
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddApplication();

// 2. Add API Services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 3. CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowWebsite", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// 4. Configure the HTTP request pipeline
app.UseSwagger();
app.UseSwaggerUI();

app.UseMiddleware<ExceptionMiddleware>();

app.UseStaticFiles();

// app.UseHttpsRedirection();
app.UseCors("AllowWebsite");
app.UseAuthorization();
app.MapControllers();

app.Run();
