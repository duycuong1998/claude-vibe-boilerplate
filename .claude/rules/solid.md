---
paths:
  - 'apps/**/*.{ts,tsx}'
  - 'packages/**/*.ts'
---

# SOLID in this project

- **S, single responsibility.** Controllers only take and return data, services hold the business logic, `infra` talks to the outside. On the web: `api` gets data, `model` computes, components display. Split a file that has to change for two different reasons.
- **O, open to extension without editing old code.** New business logic is a new module or feature. When the same `if` or `switch` on a type appears in several places, turn each type into an entry of a lookup table or a class.
- **L, interchangeable implementations.** Every class implementing a contract keeps its promises: same return type, same way of reporting errors. No method exists only to throw "not supported".
- **I, small contracts.** A contract has only the methods its callers really use. A component receives exactly the data it displays.
- **D, depend on contracts.** External services (file storage, email, payment, AI) are declared as an `abstract class` in `infra`, and business code receives the contract through its constructor. Example: `FileStorage` is the contract, `S3FileStorage` the implementation, and `infra.module.ts` connects them.

## Do not overdo it

- Create a contract only for an external service, or once there are two implementations. Business services use the class directly.
- Prisma already is the data access layer. Services call it directly, without a repository on top.
- Leave duplication in two places alone. Extract it when a third appears.

`pnpm lint:boundaries` checks part of this: import direction, controllers not calling `infra`, modules not using each other's internals, components not calling the server directly. Tech-lead reviews the rest at acceptance.
