using ConvocationApp.DataAccess;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace ConvocationApp.Controllers {

    [Route("api/[controller]/[action]")]
    [ApiController]
    public class AttendeeController(AttendeeCache attendeeCache, AttendeeContext attendeeContext) : Controller {

        private readonly AttendeeCache attendeeCache = attendeeCache;
        private readonly AttendeeContext attendeeContext = attendeeContext;

        [HttpGet]
        [HttpPost]
        public string GetAttendee(string id) {
            if (string.IsNullOrWhiteSpace(id)) {
                return JsonSerializer.Serialize(new Attendee());
            }
            id = GetRealId(id);
            var attendee = attendeeContext.Attendees.FirstOrDefault(a => a.NetId == id || a.Uin == id) ?? new Attendee();
            if (string.IsNullOrWhiteSpace(attendee.NetId)) {
                attendee.NetId = id;
            }
            return JsonSerializer.Serialize(attendee);
        }

        [HttpGet]
        [HttpPost]
        public string GetSign(string sign) {
            return JsonSerializer.Serialize(attendeeCache.GetAttendee(sign));
        }


        [HttpGet]
        [HttpPost]
        public IEnumerable<string> GetAttendeeListFull(string id) {
            return attendeeContext.Attendees.Where(a => a.NetId.Contains(id)).Select(a => a.NetId).OrderBy(t => t);
        }

        [HttpGet]
        [HttpPost]
        public IEnumerable<string> GetAttendeeList(string id) {
            return attendeeContext.Attendees.Where(a => !a.DatePickedUp.HasValue && a.NetId.Contains(id)).Select(a => a.NetId).OrderBy(t => t);
        }

        [HttpGet]
        [HttpPost]
        public async Task<bool> MarkAsAttended(string id) {
            var attendee = attendeeContext.Attendees.FirstOrDefault(a => a.NetId == id);
            if (attendee == null || attendee.DatePickedUp.HasValue) {
                var isUin = new Regex("^(0|[1-9][0-9]*)$").IsMatch(id);
                attendeeContext.Attendees.Add(new Attendee {
                    DatePickedUp = DateTime.Now,
                    IsPreregistered = false,
                    NetId = isUin ? "" : id,
                    Uin = isUin ? id : ""
                });
                await attendeeContext.SaveChangesAsync();
                return false;
            }
            attendee.DatePickedUp = DateTime.Now;
            await attendeeContext.SaveChangesAsync();
            return true;
        }

        [HttpGet]
        [HttpPost]
        public string SetSign(string sign, string id, bool usePicture) {
            if (string.IsNullOrWhiteSpace(id)) {
                attendeeCache.ResetAttendee(sign);
                return "reset";
            }
            id = GetRealId(id);
            var attendee = attendeeContext.Attendees.FirstOrDefault(a => a.NetId == id || a.Uin == id) ?? new Attendee();
            if (attendee != null && !string.IsNullOrWhiteSpace(attendee.NetId)) {
                attendee.UseImage = usePicture;
                attendeeCache.SetAttendee(sign, attendee);
                return "set";
            }
            return "";
        }


        private string GetRealId(string id) {
            if (id.StartsWith("%") && id.Contains("^CARDHOLDER/UNIVERSITY^")) {
                return id.Substring(6, 9);
            }
            if (id.Length == 28) {
                return id.Substring(4, 9);
            }
            return id.Trim().ToLowerInvariant();
        }

    }
}
