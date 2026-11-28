export interface Rule {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Winner {
  id: string;
  participantName: string;
  imageUrl: string | null;
  challengeName: string | null;
  discountAwarded: string | null;
  completedAt: string;
}

export type RuleForm = {
  title: string;
  description: string;
  position: string;
  isActive: boolean;
};

export type WinnerForm = {
  participantName: string;
  imageUrl: string;
  challengeName: string;
  discountAwarded: string;
  completedAt: string;
};

export const emptyRule: RuleForm = {
  title: "",
  description: "",
  position: "",
  isActive: true,
};

export const emptyWinner: WinnerForm = {
  participantName: "",
  imageUrl: "",
  challengeName: "",
  discountAwarded: "",
  completedAt: new Date().toISOString().split("T")[0],
};
