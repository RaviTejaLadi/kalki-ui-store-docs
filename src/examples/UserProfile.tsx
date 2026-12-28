import { buildCore, draftKit, useHub } from "kalki-ui-store";
import { Mail, Phone, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
        <div className="flex items-center justify-between gap-2">
          <CardTitle>User Profile</CardTitle>
          <Badge variant="secondary" className="font-mono">
            buildCore() + useHub()
          </Badge>
        </div>
        <CardDescription>
          Framework-free core module bound into React with{" "}
          <code className="font-mono text-xs">useHub(profileCore)</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1.5">
          <Label
            htmlFor="profile-name"
            className="flex items-center gap-1.5 text-muted-foreground"
          >
            <User className="h-3.5 w-3.5" /> Name
          </Label>
          {profile.editing ? (
            <Input
              id="profile-name"
              value={profile.name}
              onChange={(e) => profile.setField("name", e.target.value)}
            />
          ) : (
            <p className="text-sm font-medium rounded-md border bg-muted/40 px-3 py-2">
              {profile.name}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="profile-email"
            className="flex items-center gap-1.5 text-muted-foreground"
          >
            <Mail className="h-3.5 w-3.5" /> Email
          </Label>
          {profile.editing ? (
            <Input
              id="profile-email"
              type="email"
              value={profile.email}
              onChange={(e) => profile.setField("email", e.target.value)}
            />
          ) : (
            <p className="text-sm font-medium rounded-md border bg-muted/40 px-3 py-2">
              {profile.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="profile-phone"
            className="flex items-center gap-1.5 text-muted-foreground"
          >
            <Phone className="h-3.5 w-3.5" /> Phone
          </Label>
          {profile.editing ? (
            <Input
              id="profile-phone"
              type="tel"
              value={profile.phone}
              onChange={(e) => profile.setField("phone", e.target.value)}
            />
          ) : (
            <p className="text-sm font-medium rounded-md border bg-muted/40 px-3 py-2">
              {profile.phone}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          variant={profile.editing ? "default" : "secondary"}
          onClick={profile.toggleEditing}
        >
          {profile.editing ? "Save Profile" : "Edit Profile"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default UserProfile;
