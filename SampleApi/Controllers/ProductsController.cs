using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SampleApi.Data;
using SampleApi.Models;

namespace SampleApi.Controllers
{
    [Authorize(Roles = "Admin")] // Requires a valid JWT token for all actions
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;

        public ProductsController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // GET: api/Products
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
        {
            return await _context.Products.ToListAsync();
        }

        // POST: api/Products
        [HttpPost]
        [Authorize(Roles = "Admin")] // Only Admins can create
        public async Task<ActionResult<Product>> PostProduct(Product product)
        {
            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProducts), new { id = product.Id }, product);
        }
        
        // Example for testing access
        [HttpGet("public-status")]
        [AllowAnonymous] // No authorization needed
        public ActionResult<string> GetPublicStatus()
        {
            return "API is running (Public Access)";
        }

        // ⭐ 3. NEW ENDPOINT: POST api/Products/upload
        [HttpPost("upload")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        // NOTE: This endpoint already requires Admin access due to the class-level [Authorize(Roles="Admin")]
        public async Task<IActionResult> UploadFile(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file uploaded.");
            }

            // 1. Define the Upload Folder Path
            // We use WebRootPath to place the files in a publicly accessible folder (wwwroot/Uploads)
            var uploadsFolderPath = Path.Combine(_env.ContentRootPath, "Uploads");
            
            // Create the directory if it doesn't exist
            if (!Directory.Exists(uploadsFolderPath))
            {
                Directory.CreateDirectory(uploadsFolderPath);
            }

            // 2. Create a unique file name to prevent conflicts
            var fileExtension = Path.GetExtension(file.FileName);
            var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
            var fullFilePath = Path.Combine(uploadsFolderPath, uniqueFileName);

            // 3. Save the file to the server's file system
            using (var stream = new FileStream(fullFilePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // 4. Save the file metadata to the database
            // NOTE: Assuming ApplicationDbContext now contains the DbSet<ProductFile>
            var fileMetadata = new ProductFile
            {
                FileName = file.FileName,
                FilePath = $"/Uploads/{uniqueFileName}", // Store a web-accessible relative path
                ContentType = file.ContentType,
                SizeInBytes = file.Length,
                UploadDate = DateTime.UtcNow
            };

            // Assuming your DbContext has a DbSet<ProductFile> named ProductFiles
            _context.Set<ProductFile>().Add(fileMetadata); 
            await _context.SaveChangesAsync();

            return Ok(new { Message = "File uploaded successfully.", FileId = fileMetadata.Id, OriginalName = file.FileName });
        }
    }
}