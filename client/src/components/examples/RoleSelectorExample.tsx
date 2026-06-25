import { useState } from "react";
import RoleSelector from "../RoleSelector";

export default function RoleSelectorExample() {
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("intermediate");

  return (
    <div className="max-w-4xl">
      <RoleSelector
        selectedRole={role}
        selectedDifficulty={difficulty}
        onRoleChange={setRole}
        onDifficultyChange={setDifficulty}
        onStart={() => console.log("Start interview", { role, difficulty })}
      />
    </div>
  );
}
