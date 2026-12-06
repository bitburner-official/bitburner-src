import React from "react";

import { Modal } from "../../../ui/React/Modal";
import Typography from "@mui/material/Typography";
import { FactionName } from "@enums";
import { Prose } from "../../../ui/React/Prose";

interface IProps {
  open: boolean;
  onClose: () => void;
}

export function FAQModal({ open, onClose }: IProps): React.ReactElement {
  return (
    <Modal open={open} onClose={onClose}>
      <>
        <Prose>
          <Typography variant="h4">How do Duplicate Sleeves work?</Typography>
          <Typography>
            Duplicate Sleeves are essentially clones. You can use them to perform any work type action, such as working
            for a company/faction or committing a crime. Having sleeves perform these tasks earns you money, experience,
            and reputation.
          </Typography>
          <Typography>
            Sleeves are their own individuals, which means they each have their own experience and stats.
          </Typography>
          <Typography>
            When a sleeve earns experience, it earns experience for itself, the player's original 'consciousness', as
            well as all of the player's other sleeves.
          </Typography>

          <Typography variant="h4">What is Synchronization (Sync)?</Typography>
          <Typography>
            Synchronization is a measure of how aligned your consciousness is with that of your Duplicate Sleeves. It is
            a numerical value between 1 and 100, and it affects how much experience is earned when the sleeve is
            performing a task.
          </Typography>
          <Typography>
            Let N be the sleeve's synchronization. When the sleeve earns experience by performing a task, both the
            sleeve and the player's original host consciousness earn N% of the amount of experience normally earned by
            the task. All of the player's other sleeves earn ((N/100)^2 * 100)% of the experience.
          </Typography>
          <Typography>Synchronization can be increased by assigning sleeves to the 'Synchronize' task.</Typography>

          <Typography variant="h4">What is Shock?</Typography>
          <Typography>
            Sleeve shock is a measure of how much trauma the sleeve has due to being placed in a new body. It is a
            numerical value between 0 and 99, where 99 indicates full shock and 0 indicates no shock. Shock affects the
            amount of experience earned by the sleeve.
          </Typography>
          <Typography>
            Sleeve shock slowly decreases over time. You can further increase the rate at which it decreases by
            assigning sleeves to the 'Shock Recovery' task.
          </Typography>

          <Typography variant="h4">Why can't I work for this company or faction?</Typography>
          <Typography>
            Only one of your sleeves can work for a given company/faction a time. To clarify further, if you have two
            sleeves they can work for two different companies/factions, but they cannot both work for the same
            company/faction.
          </Typography>

          <Typography variant="h4">How do I buy Augmentations for my Sleeves?</Typography>
          <Typography>Your Sleeve needs to have a Shock of 0 in order for you to buy Augmentations for it.</Typography>

          <Typography variant="h4">Why can't I buy the X Augmentation for my sleeve?</Typography>
          <Typography>
            Certain Augmentations, like {FactionName.Bladeburners}-specific ones and NeuroFlux Governor, are not
            available for sleeves. You also need enough current reputation on some faction that offers that
            Augmentation.
          </Typography>

          <Typography variant="h4">
            Do sleeves get reset when installing Augmentations or switching BitNodes?
          </Typography>
          <Typography>
            Sleeves are reset when switching BitNodes, but not when installing Augmentations. However installing
            Augmentations on a sleeve does reset their stats.
          </Typography>

          <Typography variant="h4">What is Memory?</Typography>
          <Typography>
            Sleeve memory dictates what a sleeve's synchronization will be when it's reset by switching BitNodes. For
            example, if a sleeve has a memory of 25, then when you switch BitNodes its synchronization will initially be
            set to 25, rather than 1.
          </Typography>
          <Typography>
            Memory can only be increased by purchasing upgrades from {FactionName.TheCovenant}. It is a persistent stat,
            meaning it never gets resets back to 1. The maximum possible value for a sleeve's memory is 100.
          </Typography>

          <Typography variant="h4">What is bonus time?</Typography>
          <Typography>
            Sleeves accumulate bonus time when they idle or when you open the game after being offline. They use bonus
            time to reduce the time requirement of their tasks so that they can complete their tasks faster.
          </Typography>
        </Prose>
      </>
    </Modal>
  );
}
