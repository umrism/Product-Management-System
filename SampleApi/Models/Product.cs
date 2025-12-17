using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SampleApi.Models
{
    public class Product
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; } // Primary Key, Auto Increment
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; }
        
        public decimal Price { get; set; }
    }
}