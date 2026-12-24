import com.sleepdiscipline.nativebridge.NightSchedule;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Arrays;

public class NightScheduleTest {
    private static final ZoneId ZONE = ZoneId.of("Europe/Bratislava");

    public static void main(String[] args) {
        NightSchedule schedule = new NightSchedule("22:00", "06:30", -5, 80);
        LocalDate dec30 = LocalDate.of(2026, 12, 30);
        LocalDate dec31 = dec30.plusDays(1);
        LocalDate jan1 = dec31.plusDays(1);

        check(schedule.activeNight(Instant.parse("2026-12-31T00:00:00Z"), ZONE).equals(dec30),
                "December 31 before dawn belongs to December 30's night");
        check(schedule.nextEvent(Instant.parse("2026-12-31T05:24:00Z"), ZONE, null, true).time
                .equals(Instant.parse("2026-12-31T05:25:00Z")), "December 31's morning pre-alarm still runs");
        check(schedule.nextEvent(Instant.parse("2026-12-31T05:26:00Z"), ZONE, null, true).time
                .equals(Instant.parse("2026-12-31T05:30:00Z")), "December 31's morning primary alarm still runs");
        check(schedule.events(dec31, ZONE).isEmpty(), "December 31's bedtime and both wake alarms are skipped");
        check(schedule.activeNight(Instant.parse("2026-12-31T21:01:00Z"), ZONE) == null,
                "December 31 stays unlocked after bedtime");
        check(schedule.activeNight(Instant.parse("2027-01-01T00:01:00Z"), ZONE) == null,
                "January 1 stays unlocked before the skipped wake time");
        check(schedule.nextEvent(Instant.parse("2026-12-31T21:01:00Z"), ZONE, null, false).night.equals(jan1),
                "January 1's bedtime resumes the schedule");
        check(schedule.nextEvent(Instant.parse("2026-12-31T21:01:00Z"), ZONE, null, true).time
                .equals(Instant.parse("2027-01-02T05:25:00Z")), "January 2's pre-alarm resumes the schedule");
        check(schedule.nextEvent(Instant.parse("2027-01-02T05:26:00Z"), ZONE, jan1.toString(), true).night
                .equals(jan1.plusDays(1)), "Scanning at the secondary alarm suppresses the same night's primary");

        NightSchedule backup = new NightSchedule("22:00", "23:59", 5, 80);
        check(backup.events(dec31, ZONE).isEmpty(), "Skip a backup that crosses into January 1");
        check(backup.events(dec30, ZONE).stream().anyMatch(event ->
                event.wake && event.time.equals(Instant.parse("2026-12-30T23:04:00Z"))),
                "Keep a December 31 backup for December 30's night");
        check(schedule.events(LocalDate.of(2027, 12, 31), ZONE).isEmpty(), "The exception repeats yearly");

        NightSchedule dec24Skip = new NightSchedule("22:00", "06:30", -5, 80,
                Arrays.asList("2026-12-24"));
        LocalDate dec23 = LocalDate.of(2026, 12, 23);
        LocalDate dec24 = LocalDate.of(2026, 12, 24);
        LocalDate dec25 = LocalDate.of(2026, 12, 25);
        check(dec24Skip.activeNight(Instant.parse("2026-12-23T21:05:00Z"), ZONE).equals(dec23),
                "December 23 evening bedtime stays locked when only December 24 is skipped");
        check(dec24Skip.events(dec23, ZONE).stream().noneMatch(event -> event.wake),
                "December 24 morning alarms are skipped when December 24 is skipped");
        check(dec24Skip.activeNight(Instant.parse("2026-12-24T21:05:00Z"), ZONE) == null,
                "December 24 evening bedtime stays unlocked");
        check(dec24Skip.activeNight(Instant.parse("2026-12-25T00:00:00Z"), ZONE) == null,
                "December 25 after midnight stays unlocked because December 24 bedtime was skipped");
        check(dec24Skip.events(dec24, ZONE).stream().noneMatch(event -> !event.wake),
                "December 24 bedtime event is skipped");
        check(dec24Skip.events(dec24, ZONE).stream().filter(event -> event.wake).count() == 2,
                "December 25 morning alarms still run when only December 24 is skipped");
        check(dec24Skip.nextEvent(Instant.parse("2026-12-23T20:00:00Z"), ZONE, null, true).time
                .equals(Instant.parse("2026-12-25T05:25:00Z")),
                "Next wake after December 23 evening skips December 24 morning and lands on December 25 morning");
        check(dec24Skip.nextEvent(Instant.parse("2026-12-24T10:00:00Z"), ZONE, null, false).night.equals(dec25),
                "Next bedtime on December 24 skips December 24 night and resumes December 25 night");

        NightSchedule sameDaySkip = new NightSchedule("22:00", "23:59", 5, 80,
                Arrays.asList("2026-12-24"));
        check(sameDaySkip.events(dec24, ZONE).isEmpty(),
                "Same-day schedule skips bedtime, primary alarm, and backup crossing midnight");

        NightSchedule custom = new NightSchedule("22:00", "06:30", -5, 80,
                Arrays.asList("2026-12-29", "2026-12-30", "2027-01-01", "2027-01-02"));
        check(custom.activeNight(Instant.parse("2026-12-30T00:00:00Z"), ZONE) == null,
                "A custom exception stays unlocked after midnight");
        check(custom.events(dec30, ZONE).stream().noneMatch(event -> !event.wake),
                "A custom exception skips bedtime");
        check(custom.events(dec30.minusDays(2), ZONE).stream().filter(event -> !event.wake).count() == 1,
                "A custom exception does not affect the previous night's bedtime");
        check(custom.events(dec30.minusDays(2), ZONE).stream().noneMatch(event -> event.wake),
                "A custom exception skips that morning's alarms from the previous night");
        Instant beforeSkips = Instant.parse("2026-12-29T20:00:00Z");
        check(custom.nextEvent(beforeSkips, ZONE, null, false).night.equals(jan1.plusDays(2)),
                "Bedtime scheduling resumes after consecutive exceptions");
        check(custom.nextEvent(beforeSkips, ZONE, null, true).time
                .equals(Instant.parse("2026-12-31T05:25:00Z")),
                "Wake scheduling still rings on December 31 morning (not skipped)");
        check(custom.nextEvent(Instant.parse("2026-12-31T10:00:00Z"), ZONE, null, true).time
                .equals(Instant.parse("2027-01-03T05:25:00Z")),
                "Wake scheduling resumes on January 3 morning (first non-skipped morning after NYE and skips)");
        check(schedule.events(dec30, ZONE).size() == 3, "Removing a custom exception restores all events");
        System.out.println("Night schedule checks passed.");
    }

    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
