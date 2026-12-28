import { buildCore, draftKit, useHub } from "kalki-ui-store";
import { Mail, Phone, User } from "lucide-react";
import { Badge } from "kalki-ui/badge";
import { Button } from "kalki-ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "kalki-ui/card";
import { Code } from "kalki-ui/code";

interface ProfileCore {
  name: string;
  email: string;
  phone: string;
  editing: boolean;
  setField: (field: "name" | "email" | "phone", value: string) => void;
  toggleEditing: () => void;
}

const profileCore = buildCore<ProfileCore>()(
  draftKit((patch) => ({
    name: "John Doe",
    email: "john@example.com",
    phone: "(555) 123-4567",
    editing: false,
    setField: (field, value) =>
      patch((draft) => {
        draft[field] = value;
      }),
    toggleEditing: () =>
      patch((draft) => {
        draft.editing = !draft.editing;
      }),
  }))
);

function UserProfile() {
  const profile = useHub(profileCore);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>User Profile</CardTitle>
          <Badge variant="info" pill size="sm" className="font-mono">
            buildCore() + useHub()
          </Badge>
        </div>
        <CardDescription>
          Framework-free core module bound into React with{" "}
          <Code variant="info">useHub(profileCore)</Code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <label htmlFor="profile-name" className="flex items-center gap-1.5 text-xs font-medium opacity-75">
            <User className="h-3.5 w-3.5 text-blue-500" /> Name
          </label>
          {profile.editing ? (
            <input
              id="profile-name"
              className="k-input"
              value={profile.name}
              onChange={(e) => profile.setField("name", e.target.value)}
            />
          ) : (
            <p className="rounded-lg border px-3 py-2 text-sm font-medium">
              {profile.name}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="profile-email" className="flex items-center gap-1.5 text-xs font-medium opacity-75">
            <Mail className="h-3.5 w-3.5 text-violet-500" /> Email
          </label>
          {profile.editing ? (
            <input
              id="profile-email"
              type="email"
              className="k-input"
              value={profile.email}
              onChange={(e) => profile.setField("email", e.target.value)}
            />
          ) : (
            <p className="rounded-lg border px-3 py-2 text-sm font-medium">
              {profile.email}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="profile-phone" className="flex items-center gap-1.5 text-xs font-medium opacity-75">
            <Phone className="h-3.5 w-3.5 text-emerald-500" /> Phone
          </label>
          {profile.editing ? (
            <input
              id="profile-phone"
              type="tel"
              className="k-input"
              value={profile.phone}
              onChange={(e) => profile.setField("phone", e.target.value)}
            />
          ) : (
            <p className="rounded-lg border px-3 py-2 text-sm font-medium">
              {profile.phone}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button
          block
          rounded
          size="md"
          variant={profile.editing ? "success" : "primary"}
          onClick={profile.toggleEditing}
        >
          {profile.editing ? "Save Profile" : "Edit Profile"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UserProfile;
