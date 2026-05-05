using Microsoft.EntityFrameworkCore;

namespace ConvocationApp.DataAccess {
    public class AttendeeContext : DbContext {
        public AttendeeContext(DbContextOptions<AttendeeContext> options) : base(options) {
            Database.EnsureCreated();
        }

        public DbSet<Attendee> Attendees { get; set; }
    }
}
