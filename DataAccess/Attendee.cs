using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace ConvocationApp.DataAccess {
    [Table("attendee", Schema = "webpublic")]
    public class Attendee {

        [JsonIgnore]
        public DateTime? DatePickedUp { get; set; }

        [NotMapped]
        public string DatePickedUpString => DatePickedUp.HasValue ? DatePickedUp.Value.ToString("MM/dd/yyyy H:mm tt") : string.Empty;

        public string Department { get; set; } = "";

        [JsonIgnore]
        public int Id { get; set; }

        [JsonIgnore]
        public byte[]? Image { get; set; }

        public bool IsPreregistered { get; set; }

        public string Name { get; set; } = "";

        public string NetId { get; set; } = "";

        public string Notes { get; set; } = "";

        public string Program { get; set; } = "";

        [JsonIgnore]
        public string Uin { get; set; } = "";

        public bool UsePartial { get; set; }

        [NotMapped]
        public bool UseImage { get; set; }

        [NotMapped]
        public string ImageString {
            get {
                return this == null || Image == null ? "" : "data:image/png;base64," + Convert.ToBase64String(Image);
            }
        }
    }

}
