import { ScheduleExplorer, type ScheduleExplorerProps } from "@/components/vl/schedule/ScheduleExplorer";
import { eventHref } from "@/site/shared";

/** ScheduleExplorer hydrated with the event links built in the browser. */
export function ScheduleView(props: Omit<ScheduleExplorerProps, "eventHref">) {
	return <ScheduleExplorer {...props} eventHref={eventHref(props.lang)} />;
}
