export type TerminalContent = {
    locale: string;
    onboarding: string;
    systemInfo: string;
    agentLabel: string;
    name: string;
    typedRole: string;
    typedRoles: string[];
    sysInit: string;
    cliLauncher: string;
    links: {
        github: string;
        linkedin: string;
        x: string;
        resume: string;
    };
    about: string;
    stack: string;
    sectionLabels: {
        about: string;
        experience: string;
        contact: string;
    };
    experience: Array<{
        role: string;
        org: string;
        period: string;
        website: string;
        commit: string;
    }>;
};
