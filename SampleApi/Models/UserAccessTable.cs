using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SampleApi.Models
{
    public class UserAccessTable
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; } // Primary Key, Auto Increment
        
        [Required]
        [MaxLength(50)]
        public string NetworkId { get; set; } = string.Empty; // e.g., domain\user.name
        
        [Required]
        [MaxLength(20)]
        public string Role { get; set; } = string.Empty; // e.g., Admin, User, Viewer
    }
}