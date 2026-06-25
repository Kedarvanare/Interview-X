import { useState } from "react";
import ConsentModal from "../ConsentModal";
import { Button } from "@/components/ui/button";

export default function ConsentModalExample() {
  const [open, setOpen] = useState(true);

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open Consent Modal</Button>
      <ConsentModal
        open={open}
        onConsent={() => {
          console.log("Consent granted");
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}
