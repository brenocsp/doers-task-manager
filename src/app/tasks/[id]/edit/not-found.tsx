import { MessagePanel } from "@/components/message-panel";

/** TEL-03 "not found" state (RF-TSK-05, RN-05). Served with HTTP status 404. */
export default function TaskNotFound() {
  return <MessagePanel title="Task not found" text="It may have been deleted." />;
}
