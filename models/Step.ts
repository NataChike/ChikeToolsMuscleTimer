export interface Step {
    name: string;
    workMinutes: number;
    workSeconds: number;
    restMinutes: number;
    restSeconds: number;
    memo: string;
};

export const emptyStep: Step = {
    name: "",
    workMinutes: 0,
    workSeconds: 0,
    restMinutes: 0,
    restSeconds: 0,
    memo: "",
};