import { getSessionUser } from "@/lib/getSessionUser";
import DmCallManager from "./DmCallManager";

// Server side of the call manager's mount: logged-in visitors only.
// getSessionUser is deduped per request, so this costs no extra lookup.
export default async function DmCallMount() {
  const user = await getSessionUser();
  if (!user) return null;
  return <DmCallManager userId={String(user._id)} />;
}
