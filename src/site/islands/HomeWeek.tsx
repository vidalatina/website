import { WeekSchedule, type WeekScheduleProps } from "@/components/vl/schedule/WeekSchedule";
import { eventHref } from "@/site/shared";

/** WeekSchedule hydrated with the event links built in the browser. */
export function HomeWeek(props: Omit<WeekScheduleProps, "eventHref">) {
	return <WeekSchedule {...props} eventHref={eventHref(props.lang)} />;
}
