import React, { useState } from "react";

import { Button, Tooltip } from "@mui/material";
import { ConfirmationModal } from "./ConfirmationModal";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { knowAboutBitverse } from "../../BitNode/BitNodeUtils";

interface IProps {
  color?: "primary" | "warning" | "error";
  noConfirmation?: boolean;
  onTriggered: () => void;
}

export function SoftResetButton({
  color = "primary",
  noConfirmation = false,
  onTriggered,
}: IProps): React.ReactElement {
  const [modalOpened, setModalOpened] = useState(false);

  function handleButtonClick(): void {
    if (noConfirmation) {
      onTriggered();
    } else {
      setModalOpened(true);
    }
  }

  const confirmationMessage = (
    <>
      Soft Reset will:
      <ul>
        <li>Reset basic stats and money</li>
        <li>Accumulate Favor for companies and factions</li>
        <li>Install Augmentations if you have any purchased</li>
        <li>Reset servers, programs, recent scripts and terminal</li>
        <li>Scripts on your home server will stop, but aren't deleted</li>
        <li>
          Stop some special mechanics (crime, study, {knowAboutBitverse() ? "Bladeburner action, Grafting task, " : ""}
          etc.)
        </li>
        <li>You will not lose overall progress or access to special mechanics</li>
      </ul>
      Are you sure?
      <br />
      <br />
    </>
  );

  return (
    <>
      <Tooltip title="Perform the same reset as when you install Augmentations. This can be used even when no Augmentations are queued. Installs any queued Augmentations.">
        <Button startIcon={<RestartAltIcon />} color={color} onClick={handleButtonClick}>
          Soft Reset
        </Button>
      </Tooltip>
      <ConfirmationModal
        onConfirm={onTriggered}
        open={modalOpened}
        onClose={() => setModalOpened(false)}
        confirmationText={confirmationMessage}
        additionalButton={<Button onClick={() => setModalOpened(false)}>Cancel</Button>}
      />
    </>
  );
}
