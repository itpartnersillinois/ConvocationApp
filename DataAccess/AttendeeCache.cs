namespace ConvocationApp.DataAccess {
    public class AttendeeCache {
        private readonly Dictionary<string, Attendee> _cache = [];

        public void SetAttendee(string sign, Attendee attendee) {
            if (!_cache.TryAdd(sign, attendee)) {
                _cache[sign] = attendee;
            }
        }

        public void ResetAttendee(string sign) {
            _cache.Remove(sign);
        }

        public Attendee? GetAttendee(string sign) {
            _cache.TryGetValue(sign, out var attendee);
            return attendee;
        }
    }
}
