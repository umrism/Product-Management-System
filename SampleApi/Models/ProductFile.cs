using System.ComponentModel.DataAnnotations;

namespace SampleApi.Models
{
    public class ProductFile
    {
        public int Id { get; set; }

        [MaxLength(256)]
        public string FileName { get; set; } = string.Empty;

        [MaxLength(512)]
        public string FilePath { get; set; } = string.Empty; 
        
        // ⭐ FIX: Increased MaxLength to 128 (or 256 for maximum safety)
        [MaxLength(128)] 
        public string ContentType { get; set; } = string.Empty;

        public long SizeInBytes { get; set; }

        public DateTime UploadDate { get; set; } = DateTime.UtcNow;
    }
}