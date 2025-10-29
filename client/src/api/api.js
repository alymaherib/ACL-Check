// Aggregator so existing imports like `import * as API from "../../api/api"` keep working.

export * from "./http";            // setToken, http (if someone needs it)
export * from "./auth";            // apiLogin, apiSignup, apiMe, apiVerify
export * from "./users";           // apiListUsers, apiCreateOperator
export * from "./events";          // apiAllEvents
export * from "./registrations";   // apiMyRegistrations
export * from "./gym";             // apiGymSchedule
export * from "./vendor";          // apiVendorRequests
export * from "./courts";          // apiCourts
export * from "./workshop";        // apiProfessorWorkshops, apiCreateWorkshop
