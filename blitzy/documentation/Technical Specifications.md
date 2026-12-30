# Technical Specification

# 1. Introduction

## 1.1 Executive Summary

`hao-backprop-test` is a single-process Node.js HTTP service whose entire runtime is one Express 5 application that publishes two fixed plain-text routes on the loopback address `127.0.0.1:3000`. The checked-out branch `abk-8313-qa` (HEAD `efe3107`) carries seven tracked files: the 24-line `server.js`, the `package.json` manifest declaring `express ^5.0.0`, the `package-lock.json` lockfile, a two-line `README.md`, and three delivery documents under `blitzy/documentation/` — a Project Guide, a Value Report and a Technical Specifications file. `README.md:1-2` states the repository's purpose in one line — "test project for backprop integration. Do not touch!" — and `package.json:2-4` describes it as package `hello_world` version `1.0.0`, "Hello world in Node.js", under the MIT licence.

The repository's value is therefore not a business function but a dependable verification target: a process that starts with one command, binds a known loopback address, answers `/` with exactly the `Hello, World!` reply existing callers already depend on, answers `/good-evening` with a reply of its own, leaves unpublished paths to Express's default `404`, and prints its readiness line only once the listener has genuinely taken its port. Three commits on the branch carry that change — `296f9d0` (declare the `express` dependency), `59dcfa5` (serve `/good-evening` from Express beside the existing `/` route) and `a36702e` (gate the startup readiness log on a successful bind) — and the Project Guide records all three requirements as complete (`blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md:3`).

### 1.1.1 Core Business Problem

The repository records no commercial problem, market need, customer contract or revenue model, and no file in the checkout names one. The need it does state is the one written in `README.md:2`: a known, minimal subject against which a "backprop integration" can be exercised. Nothing in the checkout acts as a client — `server.js:1` requires only `express`, and no outbound request, SDK, webhook or datastore appears anywhere in the branch — so the integration is driven from outside the project and this codebase supplies the target side.

The concrete problems the delivered change addresses are visible against the predecessor revision `9a12e26`, where `server.js` built a server on Node's built-in `http` module and registered a single catch-all request handler, so every path and method received the same `Hello, World!` reply.

| Problem the change addresses | Predecessor behaviour (`9a12e26`) | Delivered behaviour |
|---|---|---|
| Publish a second address with a reply of its own while existing callers stay untouched | One catch-all handler answered every path identically, so any second reply would have changed the first | Two `app.get` registrations; the `/` handler's three response statements carried over verbatim and `/good-evening` added beside it (`server.js:8-18`, commit `59dcfa5`) |
| Stop unpublished paths borrowing the home-page reply | Every path returned `Hello, World!` | No fallback route is registered, so unmatched paths reach Express's default `404` (verified: `GET /nope` → `404 Not Found`) |
| Report readiness only when the port was actually taken | The `server.listen` callback fired on `listening` only | The readiness line is attached to `server.once('listening', …)`, because Express 5.3.0 wraps a trailing `app.listen` callback and registers it on the server's `error` event as well (`node_modules/express/lib/application.js:597-606`), which would report readiness on a failed bind (commit `a36702e`) |
| Declare the single dependency the service needs | `package.json` declared no dependencies | `"dependencies": { "express": "^5.0.0" }` (`package.json:11-13`, commit `296f9d0`) |

### 1.1.2 Key Stakeholders and Users

The repository contains one human attribution, `"author": "hxu"` (`package.json:9`). The roles below are derived from the repository's naming, structure and delivery documents rather than from any named stakeholder list.

| Stakeholder / user | Basis in repository | What they depend on |
|---|---|---|
| Owner of the backprop integration | README name `hao-backprop-test` and the directive "Do not touch!" (`README.md:1-2`) | The project remaining a stable fixture whose existing `/` reply never changes |
| QA / integration engineer | Checked-out branch `abk-8313-qa` and remote `ABK-8313-QA-Repository` | A reproducible subject that starts the same way every time and fails loudly when it cannot |
| Automated integration harness | The two registered routes (`server.js:8-18`) | An assertable contract: `GET /` → `200`, `text/plain`, 14 bytes; `GET /good-evening` → `200`, `text/plain`, 13 bytes; unmatched paths → `404` |
| Operator launching the process | `package.json:1-14` and `server.js:20-24` | A launch path (`node server.js`, or `npm start` via npm's implicit default) and one stdout line naming the address it is serving |
| Reviewer merging the delivery | Project Guide sections 3 and 4 | A readable diff of the three change commits plus a decision on the two recorded divergences |

The recorded instruction "Do not touch!" (`README.md:2`) makes the primary stakeholder relationship custodial: the fixture is expected to stay inert, and every capability below is justified only as far as it keeps the fixture dependable for the integration that exercises it.

### 1.1.3 Expected Business Impact and Value Proposition

Impact is deliberately bounded: the service carries no production traffic, persists no data, serves no interactive user, and publishes nothing beyond two constant strings. Its contribution is the reliability and precision of the verification it enables. The Value Report attached to the delivery (`blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md`) accounts for the change as four capabilities.

| Value driver | How the code delivers it | Hours recorded |
|---|---|---|
| Answer a second address on its own terms | `app.get('/good-evening', …)` returns `200`, `Content-Type: text/plain`, and the 13-byte body `Good evening\n`; an unpublished path no longer receives the home-page reply (`server.js:14-18`) | 6 |
| Startup that announces itself only when it is genuinely listening | The single stdout line comes from `server.once('listening', …)`; a second instance against a held port exits 1 with Node's `EADDRINUSE` diagnostic and prints no readiness line (`server.js:20-24`) | 5 |
| Install with one declared dependency, lockfile undisturbed | `express` is declared in `package.json:11-13`; installing with the lockfile bypassed resolves `express@5.3.0` and leaves the tracked `package-lock.json` byte-identical | 2 |
| Existing callers see no change | `GET /` returns the same status, content type and 14-byte body it returned before the change (`server.js:8-12`) | 1 |

Against those four capabilities the Value Report records 14 engineer-hours, costed at $1,400 at $100 per hour and equivalent to 1.8 working days for one engineer, and the Project Guide records the delivery at 3 of 3 requirements complete, 96.6% complete, with 0.5 hours of branch review outstanding. Four items remain open as decisions rather than as code: the branch review and merge; how `express` is installed, since the tracked lockfile records no `express` entry and `npm ci` therefore fails; whether any automated check is added, given `npm test` exits 1; and how the server is started, supervised and reached, given the literals `127.0.0.1` and `3000` have no override and no start script, service unit or container definition exists (`blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md:31-40`).

Three boundaries qualify the proposition. The listener binds loopback only (`server.js:3`), so remote clients cannot reach either route; the branch ships no automated verification of the two replies; and the checked-in `blitzy/documentation/Technical Specifications.md`, together with `main` at `edfc6e8`, both predate the Express change and no longer describe the code in this branch.


## 1.2 System Overview

### 1.2.1 Project Context

#### 1.2.1.1 Business Context and Market Positioning

The repository states no business context, market, customer or competitor, and no file in the checkout claims one. Its self-description places it in the class of minimal hello-world programs (`package.json:4`), while the README assigns it a single role — a test project for a "backprop integration" (`README.md:2`). The remote name `ABK-8313-QA-Repository` and the checked-out branch `abk-8313-qa` are the further context available, and both point to a QA or integration-verification fixture rather than to a product with a market.

| Attribute | Value in the checkout | Evidence |
|---|---|---|
| README name / purpose | `hao-backprop-test`; "test project for backprop integration. Do not touch!" | `README.md:1-2` |
| Package name / version / description | `hello_world` `1.0.0`; "Hello world in Node.js" | `package.json:2-4` |
| Author / licence | `hxu` / MIT | `package.json:9-10` |
| Declared entry point | `index.js` — no such file in the branch | `package.json:5` |
| Actual runtime entry point | `server.js`, 24 lines | `server.js:1-24` |
| Declared dependency | `express ^5.0.0`; resolved to `5.3.0` during verification | `package.json:11-13` |
| Verified toolchain | Node.js `v22.23.5`, npm `11.21.3` | Local run of `node --version`, `npm --version` |
| Branch and history | `abk-8313-qa` at `efe3107`, a merge of `9a12e26` and `8cd0011`; eight commits, one remote | `git log`, `git branch -vv` |

The three documents under `blitzy/documentation/` are part of the delivered branch: the Project Guide records delivery status and the decisions still open, the Value Report accounts for the effort avoided by the change, and the Technical Specifications file is a specification written for the pre-Express state at `9a12e26`. That specifications file states that the project has no dependencies, that `server.js` is built on Node's built-in `http` module, and that every request receives the same reply — all three statements are contradicted by the current `server.js:1-18` and `package.json:11-13`, so this document treats it as historical context and derives every statement from the code, the manifest, the delivery documents and the verified runtime behaviour.

#### 1.2.1.2 Current System Limitations and Predecessor State

The system being upgraded is this repository's own earlier revision. At `9a12e26`, `server.js` built a server on Node's built-in `http` module with one catch-all request handler, which answered every method and path with `Hello, World!`, and `package.json` declared no dependencies. Commits `296f9d0`, `59dcfa5` and `a36702e` replaced that with an Express application carrying two `GET` registrations. The limitations below are the constraints the code still carries, and they are what any future work would have to address.

| Limitation | Effect | Evidence |
|---|---|---|
| Host and port are literals | Only `127.0.0.1:3000` is served; a run with `PORT=4000 HOST=0.0.0.0` still printed the `127.0.0.1:3000` readiness line and refused connections on 4000 | `server.js:3-4`, verified run |
| Route matching is Express's default | `HEAD` and `OPTIONS` on a published path return `200` (Express supplies `Allow: GET, HEAD`), and `/good-evening/` and `/GOOD-EVENING` return `200` — verified, and recorded as an open divergence in the Project Guide | `server.js:8, 14`, verified run |
| Manifest points to a missing module | `"main": "index.js"` names a file absent from the branch, so `node .` cannot start the service and the package cannot be consumed through its declared entry point | `package.json:5` |
| Lockfile records no `express` entry | `npm ci` fails with `EUSAGE`, and any install resolves the newest 5.x rather than the `5.3.0` verified here | `package-lock.json:1-13`, verified run |
| No start script declared | Launch depends on npm's implicit `node server.js` default for `npm start` | `package.json:6-8` |
| No automated verification of any kind | `npm test` prints `Error: no test specified` and exits 1; no linter or type check is installed, so a later edit can break either reply without anything failing | `package.json:7`, verified run |
| One diagnostic line, no observability | The only output is the readiness line; there is no per-request logging, metric, health endpoint, tracing or graceful-shutdown handler | `server.js:20-24` |
| No deployment or supervision definition | No start script, service unit, container definition or CI configuration exists, and after a crash the server stays down until it is started again | Branch inventory |
| Branch divergence | `main` at `edfc6e8` ("Create userService.js") carries a pre-Express `server.js`, a dependency-free `package.json` and a `userService.js` module that are absent here, and it lacks the Express change and the delivery documents; `origin/Fllow-branch` sits at `9a12e26` | `git log`, `git diff main HEAD` |

#### 1.2.1.3 Integration with the Existing Enterprise Landscape

The branch has one runtime integration surface and it is inbound. No code opens an outbound connection: `server.js:1` requires only `express`, and the sole external fetch in the system happens at install time, when npm resolves `express ^5.0.0` from the registry.

| Surface | Direction | Contract as implemented | Evidence |
|---|---|---|---|
| `GET /` on `127.0.0.1:3000` | Inbound, same host | `200 OK`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n`; `HEAD` also `200` | `server.js:8-12`, verified run |
| `GET /good-evening` on `127.0.0.1:3000` | Inbound, same host | `200 OK`, `Content-Type: text/plain`, `Content-Length: 13`, body `Good evening\n`; `HEAD` also `200` | `server.js:14-18`, verified run |
| Any unpublished path, or a non-`GET` method on a published path | Inbound, same host | Express's default `404 Not Found` HTML body with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` | `server.js:8-18`, verified with `GET /nope` and `POST /good-evening` |
| npm registry | Outbound, install time only | One resolution of `express ^5.0.0`; `CI=true npm install --no-package-lock` added 68 packages and reported `express 5.3.0` | `package.json:11-13`, verified run |
| The "backprop" integration named by the README | External, driven from outside this repository | Not specified in the checkout; the project supplies the target and contains no client code | `README.md:2`, `server.js:1-24` |

Because the listener binds `127.0.0.1`, the harness that exercises it must run on the same host or share its network namespace; the repository offers no configuration path that would widen the bind, so a remote integration would need a proxy, a port forward or a code change.

### 1.2.2 High-Level Description

#### 1.2.2.1 Primary System Capabilities

The system does two things: it answers two fixed addresses with two fixed plain-text replies, and it reports that it is listening only once it really is.

| Capability | Behaviour as implemented | Evidence |
|---|---|---|
| Per-path routing for two addresses | Two `app.get` registrations, `/` and `/good-evening`, each ending its own response with a literal string and setting status and content type explicitly | `server.js:8-18` |
| Fixed loopback coordinates | Listener bound to host literal `127.0.0.1` and port literal `3000` on one Express application | `server.js:3-6, 20` |
| Distinct handling of unpublished paths | No fallback route, so unmatched paths fall through to Express's default `404` | `server.js:8-18`, verified run |
| Startup readiness notification | One `console.log` line on stdout emitted from the `listening` event of the server returned by `app.listen`, so a bind failure prints nothing and exits 1 with Node's `EADDRINUSE` diagnostic | `server.js:20-24`, verified run |

No other capability exists in the branch: there is no third route, no parameterised or wildcard route, no middleware of its own, no template or static-file serving, no data store, no configuration reader, no authentication and no health endpoint distinct from the two replies.

#### 1.2.2.2 Major System Components

The runtime consists of one module and one manifest; the remaining tracked files are documentation and lock data.

| Component | Type | Role | Evidence |
|---|---|---|---|
| `server.js` | Node.js module — runtime entry point, 24 lines | Requires `express`, defines the host and port literals, creates one application, registers the two `GET` routes, starts the listener and attaches the readiness line to `listening` | `server.js:1-24` |
| `package.json` | npm manifest | Declares identity, version, description, licence and author; declares `express ^5.0.0` as the only dependency; declares the intentionally failing `test` script that fails by design; names a `main` file that is absent | `package.json:1-14` |
| `package-lock.json` | npm lockfile, `lockfileVersion` 3 | Records the dependency graph, which contains only the root package entry and therefore no `express` node | `package-lock.json:1-13` |
| `README.md` | Documentation | States the project name, its purpose as a test project for a backprop integration, and the instruction not to modify it | `README.md:1-2` |
| `blitzy/documentation/` | Delivery documentation folder | Project Guide (status, remaining decisions, divergences, run instructions), Value Report (effort and value accounting), Technical Specifications (specification for the pre-Express state) | Three files, 82, 85 and 7048 lines |

#### 1.2.2.3 Core Technical Approach

The implementation is one Express 5 application whose entire configuration surface is two literals in the module body, with no environment lookup and no configuration file.

```js
// server.js:3-4, 20 — the whole configuration surface
const hostname = '127.0.0.1';
const port = 3000;
const server = app.listen(port, hostname);
```

Each route sets `res.statusCode`, sets `Content-Type: text/plain`, and terminates the response with a literal string (`server.js:9-11, 15-17`); neither handler reads the request, so query strings, headers and bodies have no influence on either reply. Because `express` wraps a trailing `app.listen` callback and attaches it to the server's `error` event as well as `listening` (`node_modules/express/lib/application.js:597-606`), the readiness line is attached to `server.once('listening', …)` instead, and a start that cannot take the port prints no readiness line and exits 1. There is no bundler, transpiler or build step: `node --check server.js` exits 0 and is the whole build.

```mermaid
flowchart TB
    Caller["HTTP client or integration harness<br/>on the same host"]
    Manifest["package.json<br/>express ^5.0.0, no start script"]

    subgraph NodeProcess["Node.js process started as: node server.js"]
        App["Express 5 application<br/>server.js:6"]
        Home["GET / handler<br/>200, text/plain, 14 bytes"]
        Evening["GET /good-evening handler<br/>200, text/plain, 13 bytes"]
        NotFound["Express default 404<br/>no fallback route registered"]
        Listen["app.listen(3000, 127.0.0.1)"]
        Ready["server.once listening<br/>prints the readiness line once"]
    end

    Caller -->|"GET / or GET /good-evening"| App
    Caller -->|"any other path or non-GET method"| App
    App --> Home
    App --> Evening
    App --> NotFound
    App --> Listen
    Listen -->|"port taken"| Ready
    Manifest -.->|"npm install resolves express"| App
```

### 1.2.3 Success Criteria

#### 1.2.3.1 Measurable Objectives

The repository records no business objective, service level objective, latency budget or availability target. The measurable conditions it does establish are the literal properties of the two replies, the routing outcome for everything else, and the startup behaviour; each row below was confirmed against the running server during this review.

| Criterion | Expected value | Verification performed |
|---|---|---|
| Startup readiness line | Exactly `Server running at http://127.0.0.1:3000/` on stdout, nothing on stderr | `node server.js`, stdout and stderr captured |
| Response to `GET /` | `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n` | `curl -i http://127.0.0.1:3000/` |
| Response to `GET /good-evening` | `200`, `Content-Type: text/plain`, `Content-Length: 13`, body `Good evening\n` | `curl -i http://127.0.0.1:3000/good-evening` |
| Unpublished path | `404 Not Found` from Express's default handler, not the home-page reply | `curl -i http://127.0.0.1:3000/nope` |
| Method handling | `POST /good-evening` → `404`; `HEAD` and `OPTIONS` → `200` with `Allow: GET, HEAD`; no custom method guard or routing setting is present | `curl -X POST`, `curl -I`, `curl -X OPTIONS` |
| Failed bind | Exit code 1, `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` on stderr, no readiness line | Second `node server.js` while the first held the port |
| Dependency install | `express@5.3.0` resolved (68 packages with its transitive dependencies), tracked `package-lock.json` unchanged | `CI=true npm install --no-package-lock` |
| Lockfile install path | Fails, because the lockfile records no `express` entry | `CI=true npm ci` |
| Syntax check | Exit 0; no bundler, transpiler, Dockerfile or CI configuration exists | `node --check server.js` |
| Test command | Prints `Error: no test specified` and exits 1; the repository ships no test suite | `npm test` |

#### 1.2.3.2 Critical Success Factors

| Factor | Why it matters | Evidence |
|---|---|---|
| The home-page reply is byte-identical to the predecessor's | Existing callers of `/` are the reason the change was constrained to adding a second address rather than reshaping the first | `server.js:8-12`, unchanged from `9a12e26`; verified 14-byte body |
| The second address answers on its own terms | The purpose of the change: `/good-evening` returns its own 13-byte reply while `/` is untouched | `server.js:14-18`, verified 13-byte body |
| Unpublished paths no longer borrow the home-page reply | What the server answers is what was published; callers can distinguish a missing route from a served one | Verified `GET /nope` → `404` |
| Readiness means the port was taken | Operators and harnesses time their first request from the readiness line, so a false one would send traffic at a port that was never bound | `server.js:20-24`, verified failed-bind behaviour |
| Coordinates stay fixed at `127.0.0.1:3000` | Harnesses hardcode the target; the literals are the contract | `server.js:3-4`, `PORT`/`HOST` verified ineffective |
| The dependency is declared and lockfile churn is avoided | Builds that track `package-lock.json` keep it byte-identical, at the cost of a failing `npm ci` | `package.json:11-13`, `package-lock.json:1-13` |
| No automated check exists | A later edit to either reply would be detected only by the consuming integration harness, not by the project itself | `package.json:7`, verified `npm test` exit 1 |
| Route strictness is Express's default | `HEAD`, `OPTIONS`, case variants and trailing-slash forms are answered `200`; whether that matches the integration's expectations is an open reviewer decision | `server.js:8, 14`; Project Guide divergence table |

The last two rows are the material risks to the others: the replies are correct and verified, but nothing in the branch guards them, and the exact route-matching envelope is wider than "only the two published paths".

#### 1.2.3.3 Key Performance Indicators

None are recorded. The branch contains no throughput, latency, error-rate or uptime target, no load test, no telemetry collector, no metric endpoint and no instrumentation beyond the single readiness line (`server.js:22-24`). No performance measurement of this service could be derived from repository content alone; any quantitative expectation therefore lives outside the repository, with the system that exercises it.

The only quantitative figures the branch does carry measure the delivery rather than the running service: the Value Report records 14 engineer-hours, 9 reviews and 8 test runs, and the Project Guide records 96.6% completion with 0.5 hours remaining. Those are project-management figures and do not describe service behaviour.


## 1.3 Scope

### 1.3.1 In-Scope

#### 1.3.1.1 Core Features and Functionalities

**Must-have capabilities.** The scope of this delivery is fully determined by the 24 lines of `server.js` and the one dependency in `package.json`; everything below exists in the branch, and nothing in it is aspirational.

| Must-have capability | Current implementation | Evidence |
|---|---|---|
| Publish `/` with its existing reply | `200`, `Content-Type: text/plain`, 14-byte body `Hello, World!\n`, carried over from the predecessor revision unchanged | `server.js:8-12` |
| Publish `/good-evening` beside it | `200`, `Content-Type: text/plain`, 13-byte body `Good evening\n` | `server.js:14-18` |
| Refuse unpublished paths | No fallback route; Express answers unmatched paths with its default `404` | `server.js:8-18`, verified run |
| Bind a fixed, known address | Host `127.0.0.1` and port `3000` as literals, with no override path | `server.js:3-4, 20` |
| Announce readiness only after a successful bind | Single `console.log` from `server.once('listening', …)`; a failed bind exits 1 with no readiness line | `server.js:20-24`, verified run |
| Declare the one dependency | `express ^5.0.0` in the manifest, installed with the tracked lockfile left untouched | `package.json:11-13`, verified run |

**Primary user workflows.** Every workflow is machine- or operator-driven; the branch defines no interactive user journey.

| Workflow | Steps | Actor |
|---|---|---|
| Install dependencies | From the checkout root, run `CI=true npm install --no-package-lock`, which resolves `express@5.3.0` and leaves `package-lock.json` unchanged; `npm ci` is not usable because the lockfile has no `express` entry | Operator or pipeline |
| Start the service | Run `node server.js` (or `npm start`, which falls back to the same command because the manifest declares no start script) and read `Server running at http://127.0.0.1:3000/` from stdout | Operator |
| Verify the home reply | Issue `GET /` and assert `200`, `text/plain`, 14 bytes, `Hello, World!\n` | Integration harness |
| Verify the second reply | Issue `GET /good-evening` and assert `200`, `text/plain`, 13 bytes, `Good evening\n` | Integration harness |
| Verify an unpublished path | Issue a request to any other path and assert `404` | Integration harness |
| Verify a failed start | Start a second instance while the port is held and assert exit code 1, `EADDRINUSE` on stderr and no readiness line | Operator or pipeline |

**Essential integrations.** Two integrations are in scope: the inbound HTTP surface that the external "backprop" integration consumes (`README.md:2`), and the install-time fetch of `express ^5.0.0` from the npm registry, which is the only external call the system ever makes. No outbound request, webhook, message broker, database connection, SDK or third-party service appears in the branch. The delivery's change-over from Node's built-in `http` module to `express` is itself the one framework-level integration, and `package-lock.json:1-13` confirms that no other package is recorded.

**Key technical requirements.** The requirements in scope are the ones the code satisfies, restated here with the evidence that fixes them.

| Requirement | Implementation | Evidence |
|---|---|---|
| Runtime | Node.js and npm only; verified on Node.js `v22.23.5` and npm `11.21.3`; the manifest declares no `engines` constraint | `package.json:1-14`, verified run |
| Dependency footprint | One declared runtime dependency, `express ^5.0.0`, resolving to `5.3.0` with 68 installed packages in total; no development dependencies | `package.json:11-13`, verified install |
| Configuration | None read at runtime; host and port are literals and `PORT`, `HOST` and `NODE_ENV` have no effect | `server.js:3-4`, verified with `PORT=4000 HOST=0.0.0.0` |
| Response contract | Two constant replies, each with status, content type and body set explicitly, plus Express's default `404` for everything else | `server.js:8-18`, verified run |
| Build | No build step; `node --check server.js` exits 0 and is the whole check | Verified run |
| Licence | MIT | `package.json:10` |

#### 1.3.1.2 Implementation Boundaries

| Boundary dimension | What the system covers | Evidence |
|---|---|---|
| System boundary | One Node.js process exposing one HTTP listener on one port with two routes; no second process, port, scheduled task or worker is created | `server.js:1-24` |
| User groups | No interactive users; the only consumers are the external integration harness and the operator who starts the process, both on the same host | `README.md:2`, `server.js:3` |
| Geographic / market coverage | Single-host loopback only; no external network exposure, no regional deployment, no configuration to widen the bind | `server.js:3`, verified `PORT`/`HOST` run |
| Data domains | Nothing persisted. Request data is never read and no store is contacted; the only data handled is the two constant response strings | `server.js:8-18` |

The README's instruction — "Do not touch!" (`README.md:2`) — is itself a boundary condition: the project is scoped to remain a stable fixture, so this scope describes what the branch delivers rather than a roadmap for a product.

### 1.3.2 Out-of-Scope

#### 1.3.2.1 Excluded Features and Capabilities

The following are out of scope because the branch contains no implementation of them, and in most cases no configuration surface through which they could be introduced without editing code.

| Excluded capability | Status in the branch |
|---|---|
| A third route, parameterised routes, routers or custom middleware | Absent — exactly two `app.get` registrations and no fallback route (`server.js:8-18`) |
| Custom method handling, route guards or strict routing settings | Absent — plain `app.get` registrations only, so Express's defaults apply (`server.js:8, 14`) |
| Request body, query, header or cookie parsing | Absent — neither handler reads `req` (`server.js:8-18`) |
| Persistence or any data store | Absent — no database client, schema or migration in the branch |
| Authentication, authorisation or transport security | Absent — plain HTTP listener with no credential or TLS handling (`server.js:1, 20`) |
| Environment-based configuration of host, port or bind interface | Absent — both are literals; no `process.env` reference exists (`server.js:3-4`) |
| Automated tests, conformance checks, linters, type checking | Absent — the sole npm script exits 1 by design (`package.json:7`) |
| Metrics, tracing, structured logging, per-request logging, health endpoint | Absent — the only output is the readiness line (`server.js:22-24`) |
| Graceful shutdown, signal handling, supervision, start script | Absent — no signal listener, start script, service unit or container definition exists |
| CI/CD pipelines, containerisation, deployment manifests | Absent — the branch holds only the files listed in section 1.4 |
| Static assets, templating, compression, caching, CORS or rate limiting | Absent — each handler writes one literal string (`server.js:8-18`) |
| Regenerating `package-lock.json` so that `npm ci` succeeds | Not done — the lockfile records no `express` entry, and the Project Guide leaves the install path as an open decision |

#### 1.3.2.2 Future Phase Considerations

No roadmap, backlog item, issue reference or phased plan exists in the branch, and the README discourages modification (`README.md:2`). The Project Guide records that no further milestones are planned for this project beyond this change. The items it does list are decisions about the delivered change rather than future scope: the branch review and merge; the install path, since `npm ci` fails and a plain `npm install` would rewrite the tracked lockfile; whether an automated check is added for `server.js` and `package.json`; and how the server is started, supervised and reached given its literal coordinates. Nothing in those decisions commits the project to further capability.

#### 1.3.2.3 Integration Points Not Covered

The branch covers no outbound integration: `server.js:1` requires only `express`, and no HTTP client, SDK, webhook emitter or messaging code exists. It also does not cover remote consumption of its own routes, since the listener binds `127.0.0.1` (`server.js:3`) and cannot accept off-host connections. The specifics of the "backprop integration" — its protocol expectations beyond a plain-text `200`, its schedule and its assertions — are not defined anywhere in the checkout. Finally, the `userService.js` module present on `main` at `edfc6e8` (a `getUser(id)` stub returning a fixed object) is not part of this branch, and neither this delivery nor its scope covers it.

#### 1.3.2.4 Unsupported Use Cases

The following will not work against the system as built, and each fails for a reason visible in the code or confirmed in the verified run.

| Use case | Why it is unsupported | Evidence |
|---|---|---|
| Reaching either route from another host or container | The listener binds loopback only and no configuration widens it | `server.js:3`, verified run |
| Running a second instance on the same host | Port 3000 is a literal with no override, so the second bind fails with `EADDRINUSE` | `server.js:4`, verified run |
| Publishing a third path or a path with parameters | Only two `app.get` registrations exist; any other path returns Express's `404` | `server.js:8-18`, verified `GET /nope` → `404` |
| Getting `404` for `HEAD`, `OPTIONS`, case variants or a trailing slash | Express answers `HEAD` and `OPTIONS` from a registered `GET` route and matches paths case-insensitively while tolerating a trailing slash | Verified: `HEAD /good-evening` → `200`, `OPTIONS /good-evening` → `200`, `/good-evening/` → `200`, `/GOOD-EVENING` → `200` |
| Changing the host or port through the environment | No `process.env` reference exists; a run with `PORT=4000 HOST=0.0.0.0` still served only `127.0.0.1:3000` | `server.js:3-4`, verified run |
| Installing with `npm ci` | The lockfile records no `express` entry, so `npm ci` fails with `EUSAGE` | `package-lock.json:1-13`, verified run |
| Consuming the package as a library via its declared entry point | `package.json:5` names `index.js`, which is not in the branch | `package.json:5` |
| Depending on `npm test` as a quality gate | The script prints `Error: no test specified` and exits 1 by design | `package.json:7`, verified run |


## 1.4 References

- `README.md` — project name `hao-backprop-test`, the stated purpose ("test project for backprop integration") and the "Do not touch!" directive that fixes the project's custodial role (lines 1-2).
- `package.json` — package identity `hello_world` `1.0.0`, description "Hello world in Node.js", `"main": "index.js"` (file absent from the branch), the intentionally failing `test` script, author `hxu`, MIT licence, the single dependency `express ^5.0.0`, and the absence of a start script and an `engines` constraint (lines 1-14).
- `package-lock.json` — `lockfileVersion` 3 with only the root package entry, establishing that no `express` node is recorded and therefore that `npm ci` fails (lines 1-13).
- `server.js` — the complete runtime implementation: `express` require, host literal `127.0.0.1`, port literal `3000`, the Express application, the `GET /` handler (lines 8-12), the `GET /good-evening` handler (lines 14-18), `app.listen(port, hostname)` and the readiness line attached to `server.once('listening', …)` (lines 20-24).
- `blitzy/documentation/` — the three delivery documents carried on the branch.
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — delivery status (3 of 3 requirements complete, 96.6%, 0.5 h remaining), the four open decisions, the two recorded divergences (readiness gating via `listening`, and Express default matching for `HEAD`, `OPTIONS`, case and trailing-slash variants), the absence of any test suite, and the run instructions.
- `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the four-capability value accounting (6, 5, 2 and 1 hours), the 14 engineer-hours and $1,400 figures, and the 9 reviews / 8 test runs / 1 issue found record.
- `blitzy/documentation/Technical Specifications.md` — specification written for the pre-Express state at `9a12e26`; cited only as historical context, because its dependency-free, single-response claims contradict the current `server.js:1-18` and `package.json:11-13`.
- `node_modules/express/lib/application.js` — the installed Express 5.3.0 sources showing `app.listen` wrapping a trailing callback with `once()` and attaching it to the server's `error` event, which is why the readiness line is attached to `listening` (lines 597-606).
- Git metadata in the checkout — `git log`, `git branch -vv` and `git diff main HEAD`, establishing the eight-commit history, the merge `efe3107` of `9a12e26` and `8cd0011`, the three change commits `296f9d0`, `59dcfa5` and `a36702e`, and the divergence of `main` at `edfc6e8` (which carries `userService.js` and the pre-Express `server.js`).
- Runtime verification on the checkout (Node.js `v22.23.5`, npm `11.21.3`) — `CI=true npm install --no-package-lock` resolving `express@5.3.0` across 68 packages with `package-lock.json` unchanged; `CI=true npm ci` failing; `node --check server.js` exiting 0; `node server.js` printing `Server running at http://127.0.0.1:3000/`; `curl -i` confirming `200` / `text/plain` / 14 bytes on `/` and 13 bytes on `/good-evening`; `GET /nope` and `POST /good-evening` returning `404` while `HEAD`, `OPTIONS`, `/good-evening/` and `/GOOD-EVENING` returned `200`; a second instance exiting 1 with `EADDRINUSE` and no readiness line; and `PORT=4000 HOST=0.0.0.0 node server.js` still binding `127.0.0.1:3000`.


# 2. Product Requirements

## 2.1 Feature Catalog

The delivered branch `abk-8313-qa` at HEAD `efe3107` implements six discrete, testable capabilities. Each is realised in the four delivered files — `server.js` (24 lines), `package.json` (14 lines), `package-lock.json` (13 lines) and `README.md` (2 lines) — and none is aspirational: the checkout carries no backlog, issue reference, milestone or roadmap, and `README.md:2` directs that the project not be modified ("Do not touch!"). This catalog is therefore the **as-built** requirement baseline, pinned to package `hello_world` `1.0.0` (`package.json:2-3`) at commit `efe3107`.

Provenance is fixed by the three change commits above the predecessor `9a12e26`. `296f9d0` added `"dependencies": { "express": "^5.0.0" }` to the manifest; `59dcfa5` replaced `require('http')` and its catch-all handler with an Express application carrying two `app.get` registrations; `a36702e` moved the readiness line off the `server.listen` callback and onto the server's `listening` event. Two capabilities predate the change and were carried over unchanged — the fixed `127.0.0.1` / `3000` literals (`server.js:3-4`) and the `Hello, World!` reply itself (`server.js:9-11`). No other file in the branch adds a capability: the three Markdown files under `blitzy/documentation/` are delivery documentation and execute nothing.

### 2.1.1 Baseline and Status Semantics

| Attribute | Value |
|---|---|
| Requirement baseline | Package `hello_world` `1.0.0`, branch `abk-8313-qa`, commit `efe3107` |
| Features catalogued | 6 — F-001 to F-006 |
| Requirements catalogued | 18 — F-001-RQ-001 to F-006-RQ-003 |
| Priority split | 13 Must-Have, 3 Should-Have, 2 Could-Have |
| Complexity split | 15 Low, 3 Medium, 0 High |
| Delivery status | 6 of 6 features Completed; Project Guide records 3 of 3 requested items complete, 96.6% overall |
| Automated verification in repository | None — `npm test` prints `Error: no test specified` and exits 1 (`package.json:7`) |

Every feature carries the status `Completed`, because each is realised in the branch and was exercised against the running server. The states `Proposed`, `Approved` and `In Development` do not occur: nothing in the checkout records an item in any of those states, and `README.md:2` commits the project to no further change. `Completed` here means *implemented and observable as described*, not *guarded by an in-repository test* — the branch contains none, and `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` §3 records the absence of tests as an open decision.

Two requirements are catalogued at priority `Could-Have` and are deliberately **not implemented**: F-003-RQ-003 (stricter route matching) and F-006-RQ-003 (regenerating the lockfile so `npm ci` succeeds). Both are recorded in the Project Guide as decisions rather than as work — F-003-RQ-003 as divergence 2 of its §4 table, F-006-RQ-003 as the install question of its §3 table. They appear here because they bound the delivered behaviour, and §2.2 marks each as open.

### 2.1.2 Feature Inventory

| Feature ID | Feature Name | Category | Priority |
|---|---|---|---|
| F-001 | Home Route Response Contract | HTTP Serving | Critical |
| F-002 | Second Published Route | HTTP Serving | High |
| F-003 | Unpublished Path and Method Rejection | Routing and Error Handling | High |
| F-004 | Fixed Loopback Listener Coordinates | Networking and Binding | Critical |
| F-005 | Bind-Gated Startup Readiness Notification | Observability and Startup | High |
| F-006 | Declared Express Dependency and Lockfile-Preserving Install | Packaging and Dependency Management | Medium |

| Feature ID | Status | Introduced In | Primary Source |
|---|---|---|---|
| F-001 | Completed | Reply carried over from `9a12e26`; re-registered as an Express route in `59dcfa5` | `server.js:8-12` |
| F-002 | Completed | `59dcfa5` | `server.js:14-18` |
| F-003 | Completed | `59dcfa5` | `server.js:8-18` |
| F-004 | Completed | Carried over unchanged from `9a12e26` | `server.js:3-4, 20` |
| F-005 | Completed | Readiness text carried over from `9a12e26`; `listening` gating added in `a36702e` | `server.js:20-24` |
| F-006 | Completed | `296f9d0` | `package.json:11-13` |

### 2.1.3 F-001 — Home Route Response Contract

| Attribute | Value |
|---|---|
| Feature ID | F-001 |
| Feature Name | Home Route Response Contract |
| Feature Category | HTTP Serving |
| Priority Level | Critical |
| Status | Completed |
| Source Location | `server.js:8-12` |
| Requirements | F-001-RQ-001 to F-001-RQ-003 |

| Description Aspect | Detail |
|---|---|
| Overview | `app.get('/')` (`server.js:8`) registers an anonymous handler that makes three fixed writes and ends the response: `res.statusCode = 200` (line 9), `res.setHeader('Content-Type', 'text/plain')` (line 10) and `res.end('Hello, World!\n')` (line 11). The handler never reads `req`, so the method, path, query string, headers and body of the request have no influence on the reply. Express adds `X-Powered-By: Express`, `Date`, `Connection: keep-alive`, `Keep-Alive: timeout=5` and a computed `Content-Length: 14`. |
| Business Value | This is the reply existing callers depend on, carried through the migration from `node:http` to Express byte for byte. The Value Report accounts the capability at 1 of the delivery's 14 hours, and §1.2.3.2 of this specification names it the first critical success factor: the change was constrained to adding a second address rather than reshaping the first. |
| User Benefits | An integration harness can assert a fixed triple — status `200`, media type `text/plain`, 14-byte body `Hello, World!\n` — with no fixture, no teardown and no request construction beyond the URL. Assertions written against the predecessor revision continue to hold. |
| Technical Context | One route on the single Express application created at `server.js:6`. There is no router module, no middleware of the project's own, no template engine, no serializer and no cache. The three statements at lines 9-11 are character-identical to the predecessor's catch-all handler at `9a12e26:server.js:7-9`, so the only observable difference is that the reply now arrives from an Express route rather than from `http.createServer`. |

| Dependency Type | Detail |
|---|---|
| Prerequisite Features | F-004 — the reply is reachable only through the listener bound at `server.js:20`. F-006 — `require('express')` at `server.js:1` must resolve before the route can be registered. |
| System Dependencies | `express ^5.0.0`, resolved to `5.3.0` during verification; the `http.Server` instance that `app.listen` creates. Verified on Node.js `v22.23.5` and npm `11.21.3`; `package.json` declares no `engines` constraint. |
| External Dependencies | None at runtime. `server.js:1` is the file's only `require`; no outbound request, SDK, datastore or third-party service appears anywhere in the branch. |
| Integration Requirements | Inbound only. The "backprop integration" named in `README.md:2` drives the request from outside the repository, and the caller must run on the same host or share its network namespace, because F-004 binds `127.0.0.1`. |

### 2.1.4 F-002 — Second Published Route

| Attribute | Value |
|---|---|
| Feature ID | F-002 |
| Feature Name | Second Published Route |
| Feature Category | HTTP Serving |
| Priority Level | High |
| Status | Completed |
| Source Location | `server.js:14-18` |
| Requirements | F-002-RQ-001 to F-002-RQ-003 |

| Description Aspect | Detail |
|---|---|
| Overview | `app.get('/good-evening')` (`server.js:14`) repeats the same three-write shape for a reply of its own: `res.statusCode = 200` (line 15), `res.setHeader('Content-Type', 'text/plain')` (line 16) and `res.end('Good evening\n')` (line 17). It is registered on the same application as F-001 with no additional listener, so both published replies are defined within eleven lines of one file. |
| Business Value | This is the purpose of the delivery: a second address answered on its own terms while the first is untouched. The Value Report accounts it at 6 of the delivery's 14 hours — the largest single capability — and the Project Guide lists it as the first completed work item. |
| User Benefits | A second assertable contract, independent of the first: status `200`, `text/plain`, 13-byte body `Good evening\n`. A harness gains a route whose reply differs from `/`, so a router that collapsed both paths onto one handler would be detected immediately. |
| Technical Context | A plain `app.get` registration with no route parameter, no wildcard and no middleware. Express's default matching applies, so the route also answers `HEAD` and `OPTIONS` (the latter with `Allow: GET, HEAD`), and matches `/good-evening/` and `/GOOD-EVENING` — all four verified during this review. |

| Dependency Type | Detail |
|---|---|
| Prerequisite Features | F-001 — the two routes share one application and one response idiom. F-004 — reachability of the address. F-006 — `express` must be installed. |
| System Dependencies | `express ^5.0.0`, resolved to `5.3.0`; Express's router and default `HEAD`/`OPTIONS` handling. |
| External Dependencies | None. |
| Integration Requirements | Inbound only, on the same listener as F-001. A query string is accepted and ignored: `GET /good-evening?x=1` returns `200` with the same 13-byte body. |

### 2.1.5 F-003 — Unpublished Path and Method Rejection

| Attribute | Value |
|---|---|
| Feature ID | F-003 |
| Feature Name | Unpublished Path and Method Rejection |
| Feature Category | Routing and Error Handling |
| Priority Level | High |
| Status | Completed |
| Source Location | `server.js:8-18` |
| Requirements | F-003-RQ-001 to F-003-RQ-003 |

| Description Aspect | Detail |
|---|---|
| Overview | No fallback route, catch-all registration or `app.use` terminator exists, so a request that matches neither `app.get('/')` nor `app.get('/good-evening')` falls through to Express's default final handler. Verified: `GET /nope` returns `404 Not Found`, `Content-Type: text/html; charset=utf-8`, `Content-Length: 143`, the body `<pre>Cannot GET /nope</pre>` inside Express's default error page, together with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`. `POST`, `PUT` and `DELETE` on a published path also return `404`. |
| Business Value | What the server answers is what was published. At the predecessor `9a12e26` every path and method received `Hello, World!`, so a mistyped request line in the consuming integration could not be distinguished from a correct one. The Project Guide records this as part of the completed per-path routing item. |
| User Benefits | Negative assertions become possible: a harness can confirm that a route was not accidentally published, and a misspelled URL fails loudly with `404` instead of silently returning the home page's reply. |
| Technical Context | The behaviour is emergent — no handler was written for it. It follows from replacing the predecessor's single catch-all handler with two specific `app.get` registrations and leaving Express's defaults in place. The rejected set is therefore narrower than "everything except the two paths": because Express answers `HEAD` and `OPTIONS` from a registered `GET` route and matches paths case-insensitively with trailing-slash tolerance, `HEAD /good-evening`, `OPTIONS /good-evening`, `/good-evening/` and `/GOOD-EVENING` all return `200` (verified). The Project Guide records this envelope as divergence 2 and leaves any tightening to a reviewer; that open item is F-003-RQ-003. |

| Dependency Type | Detail |
|---|---|
| Prerequisite Features | F-001 and F-002 — the `404` exists only because two specific registrations replaced the predecessor's catch-all. F-004 — reachability. |
| System Dependencies | Express 5.3.0's default final handler and router matching rules; no routing setting such as `strict routing` or `case sensitive routing` is configured. |
| External Dependencies | None. |
| Integration Requirements | Inbound. Affects every unpublished path and every method other than `GET` and `HEAD` on a published path, so the consuming harness's negative assertions depend on it. |

### 2.1.6 F-004 — Fixed Loopback Listener Coordinates

| Attribute | Value |
|---|---|
| Feature ID | F-004 |
| Feature Name | Fixed Loopback Listener Coordinates |
| Feature Category | Networking and Binding |
| Priority Level | Critical |
| Status | Completed |
| Source Location | `server.js:3-4, 20` |
| Requirements | F-004-RQ-001 to F-004-RQ-003 |

| Description Aspect | Detail |
|---|---|
| Overview | `const hostname = '127.0.0.1'` and `const port = 3000` are module literals (`server.js:3-4`) passed to `app.listen(port, hostname)` (`server.js:20`). The same two literals are interpolated into the readiness line (`server.js:23`), so the announced address cannot drift from the bound one. No `process.env` reference, configuration file or command-line argument exists anywhere in the branch. |
| Business Value | Harnesses hardcode the target, so the literals are the contract. Both were carried over unchanged from `9a12e26`, so no caller required reconfiguration for the Express migration, and §1.2.3.2 of this specification lists the fixed coordinates among the critical success factors. |
| User Benefits | One known address — `http://127.0.0.1:3000/` — on which both routes appear, with nothing to set before a run. A run with `PORT=4000 HOST=0.0.0.0` still served only `127.0.0.1:3000` (verified), so an environment cannot silently relocate the fixture. |
| Technical Context | One `app.listen` call, one socket, one port. Verified with `ss -ltnp`: a single `node` listener on `127.0.0.1:3000`. The loopback bind is the only network restriction the system applies, and it is what confines consumption to the same host. |

| Dependency Type | Detail |
|---|---|
| Prerequisite Features | F-006 — `express` must resolve before `server.js:20` executes. |
| System Dependencies | Node's `net`/`http` binding, reached through Express's `app.listen`; Node.js `v22.23.5` verified. |
| External Dependencies | None. |
| Integration Requirements | The consuming harness must run on the same host or share the network namespace; the repository offers no configuration path that widens the bind. |

### 2.1.7 F-005 — Bind-Gated Startup Readiness Notification

| Attribute | Value |
|---|---|
| Feature ID | F-005 |
| Feature Name | Bind-Gated Startup Readiness Notification |
| Feature Category | Observability and Startup |
| Priority Level | High |
| Status | Completed |
| Source Location | `server.js:20-24` |
| Requirements | F-005-RQ-001 to F-005-RQ-003 |

| Description Aspect | Detail |
|---|---|
| Overview | `app.listen(port, hostname)` returns the Node `http.Server` into `const server` (`server.js:20`), and `server.once('listening', …)` prints `Server running at http://127.0.0.1:3000/` (`server.js:22-24`). On a successful bind stdout carries exactly that one 41-byte line, stderr is empty, and the process stays in the foreground; six subsequent requests added no further output (verified). |
| Business Value | Whoever starts the server learns it is up only once it is genuinely listening, and a second copy that could not take the address and port fails aloud instead of claiming readiness. The Value Report accounts the capability at 5 of the delivery's 14 hours and the Project Guide lists it as a completed item. |
| User Benefits | An operator or harness can time its first request from the readiness line without a retry loop, and a failed start is unambiguous: exit code 1, empty stdout, and `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` on stderr (verified by starting a second instance while the first held the port). |
| Technical Context | The gating shape is deliberate rather than incidental. Express 5.3.0's `app.listen` wraps a trailing callback with `once()` and registers it on the server's `error` event as well as `listening` (`node_modules/express/lib/application.js:598-606`), so the earlier `app.listen(port, hostname, cb)` form would print readiness on a failed bind and consume Node's diagnostic. Commit `a36702e` attaches the listener to `listening` alone; the Project Guide records the departure as divergence 1. |

| Dependency Type | Detail |
|---|---|
| Prerequisite Features | F-004 — supplies both the coordinates the line reports and the bind whose outcome gates it. |
| System Dependencies | Express 5.3.0's `app.listen` wrapper (`node_modules/express/lib/application.js:598-606`) and Node's `http.Server` `listening` and `error` events. |
| External Dependencies | None. |
| Integration Requirements | The exact stdout text is the readiness contract for the operator or pipeline that consumes it; a run must be able to distinguish the readiness line from the process's exit status. |

### 2.1.8 F-006 — Declared Express Dependency and Lockfile-Preserving Install

| Attribute | Value |
|---|---|
| Feature ID | F-006 |
| Feature Name | Declared Express Dependency and Lockfile-Preserving Install |
| Feature Category | Packaging and Dependency Management |
| Priority Level | Medium |
| Status | Completed |
| Source Location | `package.json:11-13`, `package-lock.json:1-13` |
| Requirements | F-006-RQ-001 to F-006-RQ-003 |

| Description Aspect | Detail |
|---|---|
| Overview | `package.json:11-13` declares `"dependencies": { "express": "^5.0.0" }` as the manifest's only dependency section; no `devDependencies`, `peerDependencies` or `optionalDependencies` exist. `package-lock.json` (`lockfileVersion` 3) still holds only the root package entry and records no `express` node, so the supported install path is `CI=true npm install --no-package-lock` — verified to exit 0, resolve `express@5.3.0` across 68 packages and leave the tracked lockfile byte-identical. `npm ci` fails on that lockfile with `EUSAGE`. |
| Business Value | The one dependency the server needs is declared beside the change that introduced it (`296f9d0`), and installs resolve it without disturbing the lockfile the consuming build tracks. The Value Report accounts the capability at 2 of the delivery's 14 hours. |
| User Benefits | A fresh checkout becomes runnable with one command that leaves the tracked files untouched, so the diff a reviewer reads contains only the intended change. |
| Technical Context | `require('express')` at `server.js:1` fails until the package is installed. The manifest declares no `engines` and no `start` script, and `"main": "index.js"` (`package.json:5`) names a file absent from the branch, so `node .` fails with `Cannot find module …/index.js` (verified). The launch path is `node server.js`, which `npm start` reproduces through npm's implicit default. |

| Dependency Type | Detail |
|---|---|
| Prerequisite Features | None. F-006 is the only feature with no prerequisite inside the catalog. |
| System Dependencies | npm `11.21.3` (verified) and the npm registry at install time. The caret range `^5.0.0` resolves the newest 5.x, which was `5.3.0` at verification. |
| External Dependencies | The npm registry — the only outbound network call the system makes, and it occurs at install time only. |
| Integration Requirements | Any pipeline that gates on a clean working tree or that installs through the lockfile. `README.md:2` and the Project Guide §3 both constrain how the lockfile may change, which is why F-006-RQ-003 is left as an open decision rather than applied. |


## 2.2 Functional Requirements

Each feature of §2.1 is expanded into three requirements using the identifier scheme `F-XXX-RQ-YYY`, where `XXX` is the feature number and `YYY` the requirement's sequence within that feature. Eighteen requirements are catalogued: 13 `Must-Have`, 3 `Should-Have` and 2 `Could-Have`; 15 are rated `Low` complexity and 3 `Medium`, none `High`. Every acceptance criterion below is written as a pass/fail observation against the running server, and every "verified" annotation records a check performed on the delivered branch during this review (Node.js `v22.23.5`, npm `11.21.3`, `express@5.3.0`).

Two requirements — F-003-RQ-003 and F-006-RQ-003 — are catalogued at `Could-Have` and are **not implemented**. Each acceptance criterion states the one condition under which it would pass, so the reader can see that the condition currently fails; both correspond to open reviewer decisions in `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` §3 and §4.

| Feature | Requirements | Priority split |
|---|---|---|
| F-001 Home Route Response Contract | F-001-RQ-001 to 003 | 3 Must-Have |
| F-002 Second Published Route | F-002-RQ-001 to 003 | 2 Must-Have, 1 Should-Have |
| F-003 Unpublished Path and Method Rejection | F-003-RQ-001 to 003 | 2 Must-Have, 1 Could-Have (open) |
| F-004 Fixed Loopback Listener Coordinates | F-004-RQ-001 to 003 | 2 Must-Have, 1 Should-Have |
| F-005 Bind-Gated Startup Readiness Notification | F-005-RQ-001 to 003 | 2 Must-Have, 1 Should-Have |
| F-006 Declared Express Dependency and Lockfile-Preserving Install | F-006-RQ-001 to 003 | 2 Must-Have, 1 Could-Have (open) |

### 2.2.1 F-001 — Home Route Response Contract

| Requirement ID | Description | Priority | Complexity |
|---|---|---|---|
| F-001-RQ-001 | `GET /` returns HTTP `200` with `Content-Type: text/plain` and the 14-byte body `Hello, World!\n` | Must-Have | Low |
| F-001-RQ-002 | The `/` handler writes status, content type and body as literals and never reads the request, so no request data alters the reply | Must-Have | Low |
| F-001-RQ-003 | The `/` reply remains byte-identical to the reply the predecessor revision `9a12e26` produced | Must-Have | Low |

| Requirement ID | Acceptance Criteria |
|---|---|
| F-001-RQ-001 | `curl -i http://127.0.0.1:3000/` returns the status line `HTTP/1.1 200 OK`, the header `Content-Type: text/plain`, the header `Content-Length: 14`, and a body whose bytes are `Hello, World!` followed by one `0x0A` (verified). PASS only if all four hold. |
| F-001-RQ-002 | `server.js:8-12` contains no reference to `req`; `GET /`, `GET /?a=1`, and a `GET /` carrying `X-Custom: abc` and `Accept: application/json` each return `200` with a 14-byte body (verified). PASS if the three replies are identical apart from the `Date` header. |
| F-001-RQ-003 | `git diff 9a12e26 HEAD -- server.js` leaves the three statements `res.statusCode = 200`, `res.setHeader('Content-Type', 'text/plain')` and `res.end('Hello, World!\n')` unchanged in content (verified), and the running branch returns the same 14-byte body. PASS if both statements and bytes are unchanged. |

| Aspect | Specification |
|---|---|
| Input Parameters | None consumed. The handler binds `req` and `res`; `req` is never referenced. The matched method is `GET`, with `HEAD` answered from the same registration; the matched path is `/` under Express's default case-insensitive, non-strict matching, so `/` and `/?a=1` both reach the handler. |
| Output/Response | `200 OK`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n`. Express adds `X-Powered-By: Express`, `Date`, `Connection: keep-alive` and `Keep-Alive: timeout=5`. |
| Performance Criteria | No latency, throughput or availability target is recorded in the repository and none is enforced in code. The handler performs no I/O, no asynchronous work and no allocation beyond the constant literal, and closes the response in the same tick at `server.js:11`. |
| Data Requirements | No datum is read, persisted or cached. The only data handled is the constant response string; there is no schema, store, file access, serialisation or session state. |

| Rule Type | Rule |
|---|---|
| Business Rules | The `/` reply is the contract existing callers depend on: no other feature may change it, and no later registration may shadow the route. `README.md:2` directs that the project not be modified, which strengthens the same constraint. |
| Data Validation | None. No request datum is read, so the route has no parsing, validation or rejection path and cannot fail on input. |
| Security Requirements | Plain HTTP on the loopback interface; no authentication, authorisation, TLS or credential handling. Because the handler writes only literals, no request-derived value reaches any output sink — verified by a `GET /` carrying an `Accept: application/json` header, which still returned `text/plain`. |
| Compliance Requirements | MIT licence (`package.json:10`). No personal, financial or regulated data is collected, stored or transmitted, and the repository records no regulatory or retention obligation. |

### 2.2.2 F-002 — Second Published Route

| Requirement ID | Description | Priority | Complexity |
|---|---|---|---|
| F-002-RQ-001 | `GET /good-evening` returns HTTP `200` with `Content-Type: text/plain` and the 13-byte body `Good evening\n` | Must-Have | Low |
| F-002-RQ-002 | The second route is served from the same Express application and the same listener as `/`, with no additional port or process | Must-Have | Low |
| F-002-RQ-003 | The `/good-evening` reply is independent of request data — query string, headers and body | Should-Have | Low |

| Requirement ID | Acceptance Criteria |
|---|---|
| F-002-RQ-001 | `curl -i http://127.0.0.1:3000/good-evening` returns `HTTP/1.1 200 OK`, `Content-Type: text/plain`, `Content-Length: 13`, and a body of `Good evening` followed by one `0x0A` (verified). PASS only if all four hold. |
| F-002-RQ-002 | `server.js` contains exactly two `app.get` calls and one `app.listen` call; `ss -ltnp` reports a single `LISTEN` socket on `127.0.0.1:3000` owned by the process; both routes answer on that one address (verified). PASS if no second listening socket exists. |
| F-002-RQ-003 | `GET /good-evening?x=1` returns `200` with a 13-byte body, and `HEAD /good-evening` returns `200` with the same `Content-Type` and no body (both verified). PASS if status, media type and body length match a plain `GET`. |

| Aspect | Specification |
|---|---|
| Input Parameters | Path `/good-evening`. `req` is bound but never read. The matched method is `GET`, with `HEAD` served from the same registration. Express's default matching also accepts `/good-evening/` and `/GOOD-EVENING` (both verified `200`); a query string is discarded before the path is matched. |
| Output/Response | `200 OK`, `Content-Type: text/plain`, `Content-Length: 13`, body `Good evening\n`, plus Express's `X-Powered-By`, `Date`, `Connection` and `Keep-Alive` headers. |
| Performance Criteria | No target is recorded or enforced. The handler is a three-statement literal write with no I/O or asynchronous work, closing the response at `server.js:17`. |
| Data Requirements | None persisted or read; the only datum is the constant 13-byte string. No template, view engine or serialiser is involved. |

| Rule Type | Rule |
|---|---|
| Business Rules | This reply is the published contract for the path. Publishing it must not alter the `/` reply (F-001-RQ-003), and a path must be answered by exactly one handler. |
| Data Validation | None; no request datum is read. The route parameter surface is empty, so no path segment is captured or validated. |
| Security Requirements | As F-001: plain HTTP on loopback, no authentication, no request-derived output. `OPTIONS /good-evening` is answered `200` by Express with `Allow: GET, HEAD`, `Content-Type: text/plain`, `Content-Length: 9` and `X-Content-Type-Options: nosniff` (verified), which discloses only the permitted method set. |
| Compliance Requirements | MIT licence; no regulated data is handled. No accessibility, localisation or content requirement is recorded — the body is an ASCII literal with a single language. |

### 2.2.3 F-003 — Unpublished Path and Method Rejection

| Requirement ID | Description | Priority | Complexity |
|---|---|---|---|
| F-003-RQ-001 | No catch-all or fallback route is registered, so any unpublished path is answered `404` by Express's default handler instead of the home-page reply | Must-Have | Low |
| F-003-RQ-002 | Methods other than `GET` and `HEAD` on a published path are answered `404` | Must-Have | Low |
| F-003-RQ-003 | Tighten route matching so `HEAD`, `OPTIONS`, case variants and trailing-slash forms of a published path are answered `404` — **open, not implemented** | Could-Have | Low |

| Requirement ID | Acceptance Criteria |
|---|---|
| F-003-RQ-001 | `curl -i http://127.0.0.1:3000/nope` returns `404 Not Found`, `Content-Type: text/html; charset=utf-8`, `Content-Length: 143`, and a body containing `Cannot GET /nope` (verified). PASS if the status is `404` and the body is not `Hello, World!\n`. |
| F-003-RQ-002 | `POST`, `PUT` and `DELETE` to `/good-evening` each return `404` (all three verified). PASS if all three return `404`; any `200` is a failure. |
| F-003-RQ-003 | Not satisfied today: `HEAD /good-evening`, `OPTIONS /good-evening`, `/good-evening/` and `/GOOD-EVENING` all return `200` (verified). PASS only when all four return `404`; achieving it requires a method guard or a routing setting in `server.js`, which the Project Guide leaves to the reviewer as divergence 2. |

| Aspect | Specification |
|---|---|
| Input Parameters | Any request path matching neither registration, or any method other than `GET`/`HEAD` on a matching path. Query strings are discarded before matching, so `?x=1` cannot turn a published path into an unpublished one. |
| Output/Response | `404 Not Found`, `Content-Type: text/html; charset=utf-8`, `Content-Length: 143`, Express's default HTML error page whose body element is `<pre>Cannot GET /nope</pre>`, with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`. |
| Performance Criteria | Rejected by Express's default final handler with no project code executing. No target is recorded or enforced. |
| Data Requirements | The default body echoes the request method and path inside the `<pre>` element. Nothing is stored and no request body is read or buffered. |

| Rule Type | Rule |
|---|---|
| Business Rules | Only the two published paths may be served. No wildcard, parameterised, regular-expression or fallback route may be registered beside them, because any such registration would answer requests the project has not published. |
| Data Validation | No request datum is validated. The path is matched, not inspected. The method and path echoed into the default error body are escaped by Express's handler — verified for `Cannot GET /nope` and `Cannot GET /%3Cscript%3E`. |
| Security Requirements | Loopback-only exposure limits reach. The default `404` body reflects request-supplied text, so its safety rests on Express's escaping rather than on project code; `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` accompany the response, and neither header is set by the project. |
| Compliance Requirements | MIT licence; no regulated data. No requirement in the repository prescribes an error-body format, an error taxonomy or a status-code convention beyond Express's defaults. |

### 2.2.4 F-004 — Fixed Loopback Listener Coordinates

| Requirement ID | Description | Priority | Complexity |
|---|---|---|---|
| F-004-RQ-001 | The HTTP listener binds host `127.0.0.1` and port `3000` as module literals | Must-Have | Low |
| F-004-RQ-002 | No environment variable, configuration file or argument changes the bind coordinates | Must-Have | Low |
| F-004-RQ-003 | The process opens exactly one listening socket on one port and creates no additional listener, timer or worker | Should-Have | Low |

| Requirement ID | Acceptance Criteria |
|---|---|
| F-004-RQ-001 | `server.js:3-4` assigns the two literals and `server.js:20` passes them to `app.listen`; while running, `ss -ltnp` reports `LISTEN … 127.0.0.1:3000 users:(("node",…))` (verified). PASS if the bound address is exactly `127.0.0.1:3000`. |
| F-004-RQ-002 | `PORT=4000 HOST=0.0.0.0 node server.js` still prints `Server running at http://127.0.0.1:3000/`, refuses connections on port 4000 and answers on port 3000 (verified); `grep -n process.env server.js` returns nothing (verified). PASS if the effective bind is unchanged under any environment. |
| F-004-RQ-003 | `server.js` contains one `app.listen` call and no `http.createServer`, `net`, `setInterval`, `setTimeout`, `worker_threads` or child-process reference (verified by reading all 24 lines); one `LISTEN` entry appears for the process. PASS if a single socket is opened. |

| Aspect | Specification |
|---|---|
| Input Parameters | None read at runtime. The coordinates are two module-scope constants: `hostname = '127.0.0.1'` (`server.js:3`) and `port = 3000` (`server.js:4`). No argument parsing and no environment lookup exist. |
| Output/Response | A listening TCP socket on `127.0.0.1:3000` serving both routes, plus the same two literals interpolated into the readiness line at `server.js:23`. |
| Performance Criteria | No concurrency, latency or connection-count target is recorded. Express's and Node's defaults apply; the observed socket was `LISTEN` with a backlog of 511 and keep-alive of 5 s. |
| Data Requirements | No configuration source — environment, file, argument or secret — is read. The coordinates exist only as literals in `server.js`. |

| Rule Type | Rule |
|---|---|
| Business Rules | The coordinates are the integration contract. A run that cannot obtain `127.0.0.1:3000` must fail rather than fall back to another port, because a silent fallback would leave the harness addressing a listener that does not exist. |
| Data Validation | No input is accepted, so no validation applies. The literals are consumed by Node's `app.listen`; no range or format check is written in project code. |
| Security Requirements | The loopback bind is the system's sole network control. It confines reach to processes on the same host or in the same network namespace; beyond it there is no TLS, authentication, authorisation, rate limiting or request filtering. |
| Compliance Requirements | None recorded. The bind exposes no data because the system holds none, and no requirement in the repository constrains the network boundary further. |

### 2.2.5 F-005 — Bind-Gated Startup Readiness Notification

| Requirement ID | Description | Priority | Complexity |
|---|---|---|---|
| F-005-RQ-001 | On a successful bind the process prints exactly one line, `Server running at http://127.0.0.1:3000/`, to stdout and nothing to stderr | Must-Have | Low |
| F-005-RQ-002 | When the bind fails because the port is held, the process prints no readiness line, writes Node's `EADDRINUSE` diagnostic to stderr and exits with code `1` | Must-Have | Medium |
| F-005-RQ-003 | The readiness listener fires at most once per process lifetime, and serving requests adds no further output | Should-Have | Low |

| Requirement ID | Acceptance Criteria |
|---|---|
| F-005-RQ-001 | `node server.js > out.log 2> err.log` writes exactly `Server running at http://127.0.0.1:3000/` — 41 bytes including the newline — to `out.log` and leaves `err.log` empty (verified). PASS if the line is byte-identical and stderr is empty. |
| F-005-RQ-002 | A second `node server.js` started while the first holds the port exits `1`, leaves stdout empty, and writes `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` to stderr behind Node's `node:events:` unhandled-error frame (verified). PASS if the exit code is non-zero, stdout is empty and the diagnostic is present. |
| F-005-RQ-003 | After six requests to the running server, `out.log` still holds exactly one line (verified); `server.js:22` uses `server.once`, not `server.on`. PASS if output never grows while the process serves. |

| Aspect | Specification |
|---|---|
| Input Parameters | The outcome of `app.listen(port, hostname)`: a successful bind emits `listening`, a failed one emits `error`. No other input is consulted and no readiness timeout is configured. |
| Output/Response | stdout: `Server running at http://127.0.0.1:3000/` followed by a newline, emitted once. On failure: no stdout, Node's unhandled-error report on stderr, process exit code `1`. |
| Performance Criteria | No timing requirement is recorded. The line is written from the `listening` handler, so it follows the bind's completion; nothing is printed before the bind resolves, which is the property a harness times its first request against. |
| Data Requirements | The message interpolates the two literals from `server.js:3-4`. Nothing is read from disk, environment or the network, and no log file is written — output goes to the process's stdout only. |

| Rule Type | Rule |
|---|---|
| Business Rules | Readiness must mean the port was taken. A bind failure must never produce the readiness line, which is why the listener is attached to `listening` rather than passed as a trailing `app.listen` callback — Express 5.3.0 registers such a callback on the server's `error` event as well (`node_modules/express/lib/application.js:598-606`). |
| Data Validation | None. The message is a template over two constants and cannot vary with request or environment input. |
| Security Requirements | The readiness line discloses the bound address to the process's own stdout only. The only network-facing disclosure added by the stack is Express's default `X-Powered-By: Express` header, which the repository does not disable. |
| Compliance Requirements | None recorded. The stdout line is the system's only observability artefact; no log retention, audit or redaction rule exists in the repository. |

### 2.2.6 F-006 — Declared Express Dependency and Lockfile-Preserving Install

| Requirement ID | Description | Priority | Complexity |
|---|---|---|---|
| F-006-RQ-001 | `package.json` declares `express ^5.0.0` as its only dependency and declares no development dependency | Must-Have | Low |
| F-006-RQ-002 | An install path exists that resolves `express` and leaves the tracked `package-lock.json` byte-identical | Must-Have | Medium |
| F-006-RQ-003 | Regenerate `package-lock.json` so that it records `express` and `npm ci` succeeds — **open, not implemented** | Could-Have | Medium |

| Requirement ID | Acceptance Criteria |
|---|---|
| F-006-RQ-001 | `package.json:11-13` contains the single entry `"express": "^5.0.0"`, and the manifest has no `devDependencies`, `peerDependencies` or `optionalDependencies` key (verified). PASS if `express` is the only declared dependency. |
| F-006-RQ-002 | On a fresh checkout, `CI=true npm install --no-package-lock` exits `0`, installs 68 packages and resolves `express@5.3.0` (verified), while `package-lock.json` retains its recorded content (sha256 `46f7913c…14612` per the Project Guide). PASS if the install succeeds and `git status` reports the lockfile unmodified. |
| F-006-RQ-003 | Not satisfied today: `CI=true npm ci` fails with `EUSAGE` because `package-lock.json` records no `express` entry (verified). PASS only when `npm ci` exits `0` against a committed lockfile that records `express`; the Project Guide leaves the choice between that and documenting the lockfile-free install to the reviewer. |

| Aspect | Specification |
|---|---|
| Input Parameters | `package.json` (`dependencies.express` = `^5.0.0`), `package-lock.json` (`lockfileVersion` 3, root entry only) and the npm registry at install time. No credential, token or registry override is configured. |
| Output/Response | `node_modules/` containing `express@5.3.0` plus its transitive closure — 68 packages installed in total — with the manifest and the tracked lockfile unchanged by the documented path. |
| Performance Criteria | No install-time budget is recorded. Verification observed 68 packages added in 565 ms; the figure is an observation, not a criterion. `node --check server.js` exits `0` and is the whole build — no bundler, transpiler or code-generation step exists. |
| Data Requirements | Dependency graph only. No application data, environment value, secret or registry credential is required; the registry read is public and anonymous. |

| Rule Type | Rule |
|---|---|
| Business Rules | The lockfile is tracked and the supported install path does not rewrite it. `npm ci` must not be used because it fails against the current lockfile, and a plain `npm install` must not be run because it would rewrite the tracked file. |
| Data Validation | The caret range `^5.0.0` accepts any 5.x release at or above `5.0.0`, so the resolved version is not pinned; verification resolved `5.3.0`. No `engines` field constrains the Node.js or npm version. |
| Security Requirements | No secret, token or private registry is configured, and the install is the system's only outbound network access. The branch records no dependency audit, no lockfile integrity hash for `express` and no vulnerability scan, so supply-chain verification is not part of the delivered feature. |
| Compliance Requirements | MIT for the package (`package.json:10`) and MIT for `express`. No licence check, SBOM or third-party notice file exists in the branch. |


## 2.3 Feature Relationships

The relationships below are the ones the delivered code and manifest actually exhibit. Because the whole runtime is one 24-line module with no router file, no middleware of the project's own and no configuration surface, the relationship set is small and entirely internal: every dependency either exists within `server.js` or is the single install-time dependency on `express`.

### 2.3.1 Feature Dependency Map

```mermaid
flowchart TB
    F006["F-006 Declared express dependency<br/>package.json:11-13"]
    F004["F-004 Fixed loopback coordinates<br/>server.js:3-4, 20"]
    F001["F-001 GET / reply<br/>server.js:8-12"]
    F002["F-002 GET /good-evening reply<br/>server.js:14-18"]
    F003["F-003 Unpublished path and method 404<br/>server.js:8-18"]
    F005["F-005 Bind-gated readiness line<br/>server.js:20-24"]

    F006 -->|"require('express') resolves"| F004
    F004 -->|"one application, one listener"| F001
    F004 --> F002
    F001 -->|"no fallback route registered"| F003
    F002 --> F003
    F004 -->|"listening event gates the line"| F005
```

| Feature | Prerequisite Features | Depended On By | Evidence |
|---|---|---|---|
| F-001 Home Route Response Contract | F-004, F-006 | F-003 | `server.js:8-12` |
| F-002 Second Published Route | F-001, F-004, F-006 | F-003 | `server.js:14-18` |
| F-003 Unpublished Path and Method Rejection | F-001, F-002 | None | `server.js:8-18` |
| F-004 Fixed Loopback Listener Coordinates | F-006 | F-001, F-002, F-003, F-005 | `server.js:3-4, 20` |
| F-005 Bind-Gated Startup Readiness Notification | F-004 | None | `server.js:20-24` |
| F-006 Declared Express Dependency and Lockfile-Preserving Install | None | F-001, F-002, F-004 | `package.json:11-13` |

Two edges in that map are structural rather than incidental. F-003 has no code of its own — it is the residue of F-001 and F-002 replacing the predecessor's catch-all handler, so it exists only while both specific registrations exist and no fallback is added. F-005 depends on F-004 alone: it reports the bind outcome and interpolates the same two literals (`server.js:23`), so the announced address and the bound address cannot diverge.

### 2.3.2 Integration Points

| Integration Point | Direction | Contract as Implemented | Evidence |
|---|---|---|---|
| `GET /` on `127.0.0.1:3000` | Inbound, same host | `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n`; `HEAD` also `200` | `server.js:8-12`, verified |
| `GET /good-evening` on `127.0.0.1:3000` | Inbound, same host | `200`, `Content-Type: text/plain`, `Content-Length: 13`, body `Good evening\n`; `HEAD` also `200` | `server.js:14-18`, verified |
| Any unpublished path, or `POST`/`PUT`/`DELETE` on a published path | Inbound, same host | `404 Not Found` from Express's default handler, with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` | `server.js:8-18`, verified |
| Process standard output | Outbound to the operator or pipeline | Exactly one 41-byte line `Server running at http://127.0.0.1:3000/`, emitted once the bind succeeds | `server.js:22-24`, verified |
| Process exit status and stderr | Outbound to the operator or pipeline | Exit `1` with Node's `EADDRINUSE` diagnostic on stderr and an empty stdout when the port is held | `server.js:20` plus Node's default error handling, verified |
| npm registry | Outbound, install time only | One resolution of `express ^5.0.0`, recorded as `5.3.0` across 68 installed packages | `package.json:11-13`, verified |
| The "backprop" integration named in `README.md:2` | External, driven from outside the repository | Not specified in the checkout: the branch supplies the target side and contains no client, webhook or SDK code | `README.md:2`, `server.js:1-24` |

Because F-004 binds `127.0.0.1`, the harness that exercises either inbound point must run on the same host or share the network namespace. The repository offers no configuration path that would widen the bind (verified: `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000`), so a remote consumer would need a proxy, a port forward or a code change.

### 2.3.3 Shared Components

| Component | Type | Features It Serves | Location |
|---|---|---|---|
| Express application instance `app` | Single object created by `express()` | F-001, F-002 register on it; F-003 arises from the registrations it does not have | `server.js:6` |
| Node `http.Server` handle `server` | Object returned by `app.listen` | F-004 owns the bind; F-005 attaches its `listening` listener | `server.js:20` |
| Host and port literals | Two module-scope constants | F-004 binds with them; F-005 interpolates them into the readiness line | `server.js:3-4, 23` |
| Three-statement response idiom | Duplicated inline code, not an extracted function | F-001 (`server.js:9-11`) and F-002 (`server.js:15-17`) each repeat it verbatim | `server.js:9-11, 15-17` |
| Express default final handler | Framework mechanism, not project code | F-003 alone | `server.js:8-18` |

The duplicated response idiom is the one shared shape that is not a shared component: no helper function, middleware or response builder is factored out, so an edit to one reply's status, media type or terminator does not propagate to the other. That duplication is also what keeps the two replies independently assertable.

### 2.3.4 Common Services

The branch implements no common service: it has no logging service (the single `console.log` at `server.js:23` is the whole of its output), no configuration service, no metrics or tracing collector, no authentication or authorisation service, no cache, no data store, no session store and no shared middleware chain. Two behaviours common to both routes come from the framework rather than from the project.

| Candidate Common Service | Present? | Evidence |
|---|---|---|
| Request or access logging | Absent | Only `server.js:23` writes output; verified one line after six requests |
| Health or status endpoint | Absent | Exactly two `app.get` registrations exist (`server.js:8, 14`) |
| Configuration service | Absent | No `process.env`, file read or argument parsing; coordinates are literals (`server.js:3-4`) |
| Metrics, tracing or structured logging | Absent | No instrumentation, exporter or metric endpoint in the branch |
| Authentication, authorisation or TLS | Absent | `server.js:1, 20` — a plain HTTP listener with no credential or certificate handling |
| Persistence, cache or session store | Absent | Neither handler reads a datum; no client, schema or migration exists |
| Project-authored middleware | Absent | No `app.use` call anywhere in `server.js` |
| Express default error handling | Present, framework-supplied | `404 Not Found` on `GET /nope` (`server.js:8-18`, verified) |
| Express default `HEAD`/`OPTIONS` handling | Present, framework-supplied | `HEAD /good-evening` and `OPTIONS /good-evening` both return `200`; the latter carries `Allow: GET, HEAD` (verified) |


## 2.4 Implementation Considerations

The considerations below are bounded by what the branch contains. No performance budget, availability target, throughput figure or security control is recorded in the repository, so where a dimension has no requirement this section says so rather than supplying a target. Two figures from the installed dependency tree frame the whole set: `express@5.3.0` declares `engines.node >= 18` and brings 27 direct dependencies, and the documented install adds 68 packages to `node_modules/` in total — the manifest's single declared dependency does not mean a single installed package.

### 2.4.1 F-001 — Home Route Response Contract

| Consideration | Detail |
|---|---|
| Technical Constraints | The reply is written with the raw Node response API rather than Express helpers — `res.statusCode = 200` and `res.setHeader('Content-Type', 'text/plain')` (`server.js:9-10`) — and terminated with `res.end` (`server.js:11`). No `next()` is called, so the handler always completes the response itself. `Content-Length: 14` is computed by Express from the body string, so editing the literal changes the advertised length automatically rather than silently disagreeing with it. |
| Performance Requirements | None recorded and none enforced. The handler performs no I/O, no asynchronous work and no allocation beyond the constant literal; the response closes in the same tick. |
| Scalability Considerations | The reply is a constant with no per-request state, so concurrency adds no application memory per request beyond the connection itself. Scaling is bounded by F-004 rather than by this feature: the port is a literal, so a second instance on the same host cannot bind (verified `EADDRINUSE`), leaving vertical capacity only. No cluster mode, worker or process manager exists in the branch. |
| Security Implications | Output is a literal, so no request-derived value reaches the response and there is no injection surface. Exposure is limited by the loopback bind (F-004); the route is plain HTTP with no authentication. Express adds `X-Powered-By: Express` (`server.js` sets no headers beyond `Content-Type`), which advertises the framework and is not disabled anywhere in the branch. |
| Maintenance Requirements | The contract lives at `server.js:9-11` and nothing in the repository guards it: `npm test` prints `Error: no test specified` and exits 1 (`package.json:7`), and no linter or type check is installed. A later edit could change the status, media type or body with no in-repository failure. The Project Guide records adding such a check as an open decision (§3, row 3). |

### 2.4.2 F-002 — Second Published Route

| Consideration | Detail |
|---|---|
| Technical Constraints | Registered with the same `app.get` form and the same three raw response statements as F-001 (`server.js:15-17`). Express matches the path case-insensitively and tolerates a trailing slash because neither `case sensitive routing` nor `strict routing` is set, and answers `HEAD` and `OPTIONS` from the `GET` registration — verified for `/good-evening/`, `/GOOD-EVENING`, `HEAD` and `OPTIONS`. |
| Performance Requirements | None recorded and none enforced. The route is a three-statement literal write with no I/O or asynchronous work, closing at `server.js:17`. |
| Scalability Considerations | Identical to F-001: no per-request state, and the listener that publishes it cannot be duplicated on the same host because the port is a literal (`server.js:4`). |
| Security Implications | As F-001 — literal-only output, loopback-only reach, no authentication. `OPTIONS /good-evening` returns `Allow: GET, HEAD` with `X-Content-Type-Options: nosniff` (verified), disclosing only the permitted method set. |
| Maintenance Requirements | The reply is one literal at `server.js:17` and is unguarded by any test. Adding a route automatically narrows the set that F-003 rejects, so any future registration must be reviewed against F-003-RQ-001. The duplicated response idiom means an edit to one reply does not propagate to the other. |

### 2.4.3 F-003 — Unpublished Path and Method Rejection

| Consideration | Detail |
|---|---|
| Technical Constraints | The behaviour is Express's default, produced with no project code: no `app.use`, no fallback `app.get('*')` and no routing settings exist (`server.js:8-18`). It is therefore coupled to framework behaviour — Express 5.3.0's default final handler produced the observed `404`, `Content-Type: text/html; charset=utf-8` and `Content-Length: 143`. Tightening the envelope as F-003-RQ-003 asks would require a method guard or a routing setting, which is the change the Project Guide leaves to the reviewer as divergence 2. |
| Performance Requirements | None recorded. Rejection happens inside Express before any project handler runs, so it costs no project work. |
| Scalability Considerations | Stateless like the two replies; rejection adds no memory or state per request. |
| Security Implications | The default error body reflects the request method and path inside a `<pre>` element — verified `Cannot GET /nope` and `Cannot GET /%3Cscript%3E`. Its safety therefore rests on Express's escaping rather than on project code. Express sends `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` with that response. Loopback reach is the only exposure control. |
| Maintenance Requirements | Any new route registration silently shrinks the rejected set, and adding a catch-all route would break F-003 entirely. A method guard introduced for F-003-RQ-003 would also change the verified `HEAD` and `OPTIONS` behaviour of both published routes, which is why the decision is a reviewer call rather than a code change. |

### 2.4.4 F-004 — Fixed Loopback Listener Coordinates

| Consideration | Detail |
|---|---|
| Technical Constraints | Two module-scope literals (`server.js:3-4`) passed to `app.listen(port, hostname)` (`server.js:20`) and reused in the readiness message (`server.js:23`). No `process.env` reference, config file or argument parsing exists, so the coordinates cannot be overridden without editing the file — verified by `PORT=4000 HOST=0.0.0.0 node server.js`, which still bound `127.0.0.1:3000`, refused 4000 and served 3000. The fixed port 3000 is also a collision constraint on a shared host, which is why the Project Guide's run instructions start the server inside a private loopback (`unshare -rn`). |
| Performance Requirements | None recorded. Node's and Express's defaults apply; the observed socket was `LISTEN` with a backlog of 511, and keep-alive was 5 s (`Keep-Alive: timeout=5`). |
| Scalability Considerations | One process, one socket, one port. Two instances on the same host cannot both bind (verified `EADDRINUSE`), and no remote client can connect because the bind is loopback, so horizontal scaling would need a proxy, a port forward or a code change. |
| Security Implications | The loopback bind is the system's sole network control and the reason neither route needs authentication. There is no TLS anywhere in the branch (`server.js:1, 20`); traffic is plain HTTP over loopback. Because no configuration path widens the bind, exposure cannot be increased by environment alone. |
| Maintenance Requirements | The host and port appear once as definitions (`server.js:3-4`) and once as interpolation in the readiness message (`server.js:23`), so a change must be made in one place for both to stay consistent. The Project Guide lists how the server is started, supervised and reached as an open decision (§3, row 4); the branch carries no start script, service unit or container definition, and after a crash the process stays down until someone runs `node server.js` again. |

### 2.4.5 F-005 — Bind-Gated Startup Readiness Notification

| Consideration | Detail |
|---|---|
| Technical Constraints | The readiness line is attached to `server.once('listening', …)` (`server.js:22-24`) rather than passed as a trailing `app.listen` callback, because Express 5.3.0 wraps such a callback with `once()` and registers it on the server's `error` event as well as `listening` (`node_modules/express/lib/application.js:598-606`). No `error` listener is registered by the project, so a bind failure surfaces as Node's unhandled-error report and exit code 1, with no custom message. |
| Performance Requirements | None recorded. Nothing is printed before the bind resolves, and the line is written from the `listening` handler, so a consumer may treat its appearance as the moment the port is usable. |
| Scalability Considerations | One line per process lifetime (`server.once`), and serving requests adds none — verified as one line after six requests. Output volume is therefore constant regardless of traffic, and no rotation is required in practice. |
| Security Implications | The line discloses the bound address to the process's own stdout only; no file, syslog or remote sink is configured. It carries no request data, credential or configuration value beyond the two source literals. |
| Maintenance Requirements | The exact text `Server running at http://127.0.0.1:3000/` is the readiness contract that the Project Guide's run instructions and any harness time against, so it must not be reworded without updating consumers. Reintroducing an `app.listen` callback would restore divergence 1 and make a failed bind announce readiness — the regression this feature exists to prevent. |

### 2.4.6 F-006 — Declared Express Dependency and Lockfile-Preserving Install

| Consideration | Detail |
|---|---|
| Technical Constraints | `package.json:11-13` declares `express ^5.0.0`; `package-lock.json` (`lockfileVersion` 3) records only the root package, so `npm ci` fails with `EUSAGE` and a plain `npm install` would rewrite the tracked lockfile. The documented path is `CI=true npm install --no-package-lock`, verified to exit 0, resolve `express@5.3.0` and leave the lockfile byte-identical. There is no build step: `node --check server.js` exits 0 and is the whole check. Two manifest defects also constrain launch — `"main": "index.js"` (`package.json:5`) names a file absent from the branch, so `node .` fails with `Cannot find module …/index.js`, and no `start` script exists, so `npm start` depends on npm's implicit `node server.js` default. |
| Performance Requirements | No install-time budget is recorded; verification observed 68 packages added in 565 ms. The caret range means install time resolves the newest 5.x, whose transitive set can change between installs. |
| Scalability Considerations | One declared dependency expands to 68 installed packages through 27 direct Express dependencies (`accepts`, `body-parser`, `finalhandler`, `router`, `serve-static` and others). None of the middleware modules is mounted by project code — no `app.use` exists — so only the router, the `listen` wrapper and the default final handler are exercised. The footprint scales with Express's own release cadence, which the caret range does not pin. |
| Security Implications | The npm registry is the only outbound network endpoint the system uses, and it is contacted at install time only; no credential or token is configured. The branch records no dependency audit, no vulnerability scan and no lockfile integrity entry for `express`, and the unpinned caret range means the installed tree is not reproducible from the manifest alone. `express@5.3.0` itself requires Node.js `>= 18`. |
| Maintenance Requirements | `package.json` and `package-lock.json` are currently inconsistent, which is the delivery's outstanding install decision (Project Guide §3, row 2). The manifest also lacks an `engines` constraint, so nothing fails fast on an unsupported Node.js version, and it lacks a `start` script, which leaves the launch path implicit. |

### 2.4.7 Assumptions and Constraints

Assumptions are inferences the branch supports but does not state; constraints are facts the delivered code and documents fix.

| ID | Assumption | Basis |
|---|---|---|
| A-001 | The consumer of both routes runs on the same host as the server or shares its network namespace | The bind is the literal `127.0.0.1` (`server.js:3`) and no configuration path widens it |
| A-002 | The two replies are the whole contract the integration asserts | `README.md:2` names the integration but the checkout specifies no further expectation |
| A-003 | The consumer discovers readiness either from the stdout line or by polling the known coordinate | `server.js:22-24` supports the first; `server.js:3-4` fixes the second; nothing else is offered |
| A-004 | `express` is installed from the public npm registry at build time | `package.json:11-13`; no vendored copy, private registry or lockfile entry exists |
| A-005 | The tracked `package-lock.json` is expected to stay unchanged | Recorded as a completed work item and a run instruction in the Project Guide §2 and §5 |
| A-006 | Any Node.js version accepted by Express 5 is usable | `package.json` declares no `engines`; the installed `express@5.3.0` declares `node >= 18`; verification used `v22.23.5` |

| ID | Constraint | Basis |
|---|---|---|
| C-001 | The project is a fixture and must not be reshaped: "test project for backprop integration. Do not touch!" | `README.md:2` |
| C-002 | Host `127.0.0.1` and port `3000` are immovable literals | `server.js:3-4`; verified under `PORT`/`HOST` |
| C-003 | `npm ci` cannot be used and a plain `npm install` must not be run | `package-lock.json:1-13` records no `express` entry; `npm ci` fails `EUSAGE`, plain install rewrites the tracked file |
| C-004 | No automated check exists — no tests, linter or type check | `package.json:7`; verified `npm test` exit 1 |
| C-005 | The declared entry point is unusable and no start script exists | `package.json:5, 6-8`; verified `node .` fails on a missing `index.js` |
| C-006 | Only one instance can run per host and only on the same host | Literal port and loopback bind (`server.js:3-4`); verified `EADDRINUSE` on a second instance |
| C-007 | Neither published reply is guarded by anything in the repository | No test suite or check script; a changed reply fails nothing locally |
| C-008 | Readiness must be attached to the server's `listening` event, not to an `app.listen` callback | Express 5.3.0 registers a trailing callback on `error` too (`node_modules/express/lib/application.js:598-606`); commit `a36702e`; Project Guide §4 divergence 1 |
| C-009 | Route matching is Express's default, so `HEAD`, `OPTIONS`, case variants and trailing-slash forms of a published path are answered `200` | `server.js:8, 14` with no routing settings; verified; Project Guide §4 divergence 2 |
| C-010 | No performance, availability or throughput target constrains the system | No such figure appears in the checkout; §1.2.3.3 records that no KPI exists |

### 2.4.8 Open Delivery Decisions

Four items in `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` §3 stand between the delivered branch and production. They are recorded here because each one modifies a requirement's status if it is taken, and none is implemented in the branch.

| Decision | Effect on Requirements | Blocking Release | Recorded Priority |
|---|---|---|---|
| Review the three commits above `9a12e26` and merge the branch, deciding both recorded divergences | Accepts or changes C-008 and C-009; F-003-RQ-003 turns on this decision | Yes | Medium, 0.5 h |
| Regenerate `package-lock.json` to record `express`, or record `CI=true npm install --no-package-lock` in the pipeline | Satisfies F-006-RQ-003, or confirms F-006-RQ-002 as the permanent path | No | Medium |
| Add an automated check for `server.js` and `package.json` — test suite, linter or type check | Provides the guard C-004 and C-007 record as missing | No | Low |
| Decide how the server is started, supervised and reached where it runs | Addresses C-002, C-006 and the absent start script of C-005 | No | Medium |

The Project Guide records 3 of 3 requested items complete, 96.6% of the work done, and 0.5 hours remaining — the review and merge being the only remaining task with planned hours.


## 2.5 Traceability Matrix

### 2.5.1 Requirement-to-Source Traceability Matrix

Every requirement traces to a line of the delivered branch and to the check that confirmed it. The "Verified By" column records what was executed during this review; where no in-repository artefact can confirm a requirement, the repository's lack of tests is named in §2.4.1.

| Requirement ID | Feature | Source Evidence | Verified By |
|---|---|---|---|
| F-001-RQ-001 | F-001 | `server.js:8-12` | `curl -i GET /` → `200`, `text/plain`, `Content-Length: 14`, `Hello, World!` |
| F-001-RQ-002 | F-001 | `server.js:8-12` | `GET /`, `GET /?a=1` and a header-bearing `GET /` all returned 14 bytes |
| F-001-RQ-003 | F-001 | `server.js:9-11`; `git diff 9a12e26..HEAD -- server.js` | Statements unchanged; same 14-byte body as the predecessor |
| F-002-RQ-001 | F-002 | `server.js:14-18` | `curl -i GET /good-evening` → `200`, `text/plain`, `Content-Length: 13`, `Good evening` |
| F-002-RQ-002 | F-002 | `server.js:6, 8, 14, 20` | Two `app.get` and one `app.listen` in the file; one socket in `ss -ltnp` |
| F-002-RQ-003 | F-002 | `server.js:14-18` | `/good-evening?x=1` → `200`, 13 bytes; `HEAD /good-evening` → `200` |
| F-003-RQ-001 | F-003 | `server.js:8-18` | `GET /nope` → `404`, body `Cannot GET /nope` |
| F-003-RQ-002 | F-003 | `server.js:8, 14` | `POST`, `PUT`, `DELETE /good-evening` each → `404` |
| F-003-RQ-003 | F-003 | `server.js:8, 14` (no routing settings) | `HEAD`, `OPTIONS`, `/good-evening/`, `/GOOD-EVENING` each → `200` — requirement not satisfied |
| F-004-RQ-001 | F-004 | `server.js:3-4, 20` | `ss -ltnp` → `LISTEN 127.0.0.1:3000`, one `node` process |
| F-004-RQ-002 | F-004 | `server.js:3-4` | `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000`; no `process.env` in the file |
| F-004-RQ-003 | F-004 | `server.js:1-24` | One `app.listen`, one `LISTEN` socket, no timer, worker or child process |
| F-005-RQ-001 | F-005 | `server.js:22-24` | One 41-byte line on stdout, stderr empty |
| F-005-RQ-002 | F-005 | `server.js:20-24`; `node_modules/express/lib/application.js:598-606` | Second instance → exit `1`, `EADDRINUSE` on stderr, stdout empty |
| F-005-RQ-003 | F-005 | `server.js:22` (`server.once`) | One line after six requests |
| F-006-RQ-001 | F-006 | `package.json:11-13` | Manifest inspection: single dependency entry, no dev dependency section |
| F-006-RQ-002 | F-006 | `package.json:11-13`, `package-lock.json:1-13` | `CI=true npm install --no-package-lock` → 68 packages, `express@5.3.0`, lockfile unmodified |
| F-006-RQ-003 | F-006 | `package-lock.json:1-13` | `CI=true npm ci` → `EUSAGE` — requirement not satisfied |

### 2.5.2 Feature-to-Delivery-Document Traceability

Each feature corresponds to a capability the delivery documents already account for, which fixes its business value and effort attribution.

| Feature | Project Guide §2 Item | Value Report Capability | Hours |
|---|---|---|---|
| F-001 Home Route Response Contract | Existing `GET /` response kept unchanged | Keep your current response unchanged | 1 |
| F-002 Second Published Route | Per-path routing and the new `GET /good-evening` response | Answer a second web address | 6 |
| F-003 Unpublished Path and Method Rejection | Per-path routing item (unmatched paths left to Express's `404`); §4 divergence 2 | Answer a second web address | Included in the 6 above |
| F-004 Fixed Loopback Listener Coordinates | Startup: bind on `127.0.0.1:3000` | Start up with a readiness signal | Included in the 5 below |
| F-005 Bind-Gated Startup Readiness Notification | Startup: readiness line printed only after a successful bind | Start up with a readiness signal | 5 |
| F-006 Declared Express Dependency and Lockfile-Preserving Install | Express declared as the only dependency, with an install path that leaves the tracked lockfile untouched | Install with one declared dependency | 2 |

The four hours figures sum to 14, matching the Value Report's total, its $1,400 figure at $100 per hour and its 1.8-working-day estimate. F-003 and F-004 carry no hours of their own: the delivery documents account for them inside the routing and startup capabilities, which is consistent with F-003 being emergent from the route registrations and F-004 having been carried over unchanged from `9a12e26`.

### 2.5.3 Baseline Supersession and Requirement Versioning

Requirement versions track the package version and the commit the catalog is pinned to.

| Catalog Version | Baseline Commit | Scope and Change |
|---|---|---|
| 1.0.0 (predecessor) | `9a12e26` | Documented in the checked-in `blitzy/documentation/Technical Specifications.md`: five features F-001 to F-005, 22 requirements, everything answered `Hello, World!`, zero dependencies |
| 1.0.0 (delivered) | `efe3107` | This section: six features F-001 to F-006, 18 requirements, per-path routing on Express 5 with one declared dependency. Supersedes the predecessor catalog above |

The checked-in specification's five features do not carry over unchanged, and three of its claims are contradicted by the delivered code. The mapping below records which of its statements still hold.

| Predecessor Feature (Technical Specifications.md §2) | Status Against Delivered Code | Current Feature |
|---|---|---|
| F-001 Core HTTP Response Contract — every request answered `Hello, World!` | Superseded: the reply now belongs to `/` alone, and other paths receive `404` | F-001 (narrowed), F-002, F-003 |
| F-002 Loopback Binding and Fixed Endpoint Coordinates | Still holds: the literals are unchanged from `9a12e26` | F-004 |
| F-003 Startup Readiness Notification | Still holds; the gating added in `a36702e` strengthens it | F-005 |
| F-004 Zero-Dependency Install-Free Package Bootstrap | Superseded: `express ^5.0.0` is declared and must be installed before the server starts | F-006 |
| F-005 Test-Script Stub and Absence of Automated Verification | Still holds, and is recorded as constraint C-004 rather than as a feature | Constraint C-004 |

### 2.5.4 Related Specification Sections and Flowcharts

| Section | Relevance to This Catalog |
|---|---|
| §1.1 Executive Summary | Establishes the four value drivers, the three change commits and the open items this catalog turns into requirements and constraints |
| §1.2.2.3 Core Technical Approach | Carries the runtime flowchart — client, Express application, both handlers, the default `404`, the listen call and the readiness listener — against which §2.3.1's dependency map is drawn |
| §1.2.3.1 Measurable Objectives | Supplies the expected-value table (startup line, both replies, `404`, method handling, failed bind, install path) that the acceptance criteria in §2.2 restate per requirement |
| §1.2.3.2 Critical Success Factors | Names the home-page invariance and the readiness gating as the material risks, which are F-001-RQ-003 and F-005-RQ-002 |
| §1.3.1.1 Core Features and Functionalities | Lists the must-have capabilities and primary workflows that §2.1 expands into features and dependencies |
| §1.3.2.4 Unsupported Use Cases | Records the behaviours that fail by design, from which constraints C-002, C-003, C-005, C-006 and C-009 are drawn |
| §2.3.1 Feature Dependency Map (this section) | The flowchart of how F-001 to F-006 depend on one another |
| §2.4.8 Open Delivery Decisions (this section) | The four decisions that would change a requirement's status if taken |
| §4 Process Flowchart | Not authored in this section; the two flowcharts this catalog relies on are the runtime diagram at §1.2.2.3 and the dependency map at §2.3.1 |


## 2.6 References

- `server.js` — the complete runtime: `require('express')` (line 1), the host and port literals (lines 3-4), the Express application (line 6), the `GET /` handler (lines 8-12), the `GET /good-evening` handler (lines 14-18), `app.listen(port, hostname)` and the readiness line on `server.once('listening', …)` (lines 20-24). Established every request and startup requirement in §2.2.
- `package.json` — package identity `hello_world` `1.0.0`, description, `"main": "index.js"` (file absent), the placeholder `test` script (line 7), author `hxu`, MIT licence (line 10), the single dependency `express ^5.0.0` (lines 11-13), and the absence of an `engines` field and a start script. Established F-006 and constraints C-003 to C-005.
- `package-lock.json` — `lockfileVersion` 3 with only the root package entry, establishing that no `express` node is recorded and that `npm ci` fails (F-006-RQ-003).
- `README.md` — project name `hao-backprop-test` and the directive "test project for backprop integration. Do not touch!" (lines 1-2). Established constraint C-001 and the external integration named in §2.3.2.
- `blitzy/documentation/` — the delivery documentation folder carried on the branch.
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — delivery status (3 of 3 items complete, 96.6%, 0.5 h remaining), the four completed work items, the four remaining decisions (§3), the two recorded divergences (§4) that fix C-008 and C-009, the absence of tests, and the run instructions (Node.js, `CI=true npm install --no-package-lock`, `node --check server.js`, `node server.js`).
- `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the four capabilities and their hours (6, 5, 2, 1), the 14 engineer-hours and $1,400 figures, the 1.8-working-day estimate and the 9 reviews / 8 test runs / 1 issue record used in §2.5.2.
- `blitzy/documentation/Technical Specifications.md` — the specification written for the pre-Express state at `9a12e26`; used only in §2.5.3 to record which of its five features still hold, because its dependency-free and single-response claims are contradicted by `server.js:1-18` and `package.json:11-13`.
- `node_modules/express/lib/application.js` — Express 5.3.0's `app.listen` wrapper (lines 598-606), showing a trailing callback registered on both `listening` and `error`. Established constraint C-008 and F-005-RQ-002.
- `node_modules/express/package.json` — the installed dependency's manifest: version `5.3.0`, `engines.node >= 18`, MIT licence and its 27 direct dependencies (`finalhandler`, `router`, `serve-static`, `body-parser` among them). Established the footprint figures in §2.4.6.
- Git metadata in the checkout — `git show 9a12e26:server.js`, `git show 9a12e26:package.json`, `git diff 9a12e26 HEAD` and per-commit statistics. Established that the host and port literals and the `Hello, World!` reply predate the change, that `296f9d0` added the dependency, `59dcfa5` introduced the two Express routes, and `a36702e` moved the readiness line onto `listening`.
- Runtime verification on the delivered branch (Node.js `v22.23.5`, npm `11.21.3`, `express@5.3.0`) — `GET /` (`200`, `text/plain`, 14 bytes), `GET /?a=1` and header-bearing requests (identical reply), `GET /good-evening` (`200`, `text/plain`, 13 bytes), `GET /good-evening?x=1`, `GET /nope` (`404`, body `Cannot GET /nope`), `POST`/`PUT`/`DELETE` on a published path (`404`), `HEAD` and `OPTIONS` (`200`, `Allow: GET, HEAD`), `/good-evening/` and `/GOOD-EVENING` (`200`), `CI=true npm install --no-package-lock` (68 packages, `express@5.3.0`, lockfile unchanged), `CI=true npm ci` (`EUSAGE`), `node --check server.js` (exit 0), `npm test` (exit 1), `node .` (missing `index.js`), a second instance on the held port (exit 1, `EADDRINUSE`, no readiness line), one stdout line after six requests, a single `LISTEN` socket via `ss -ltnp`, and `PORT=4000 HOST=0.0.0.0 node server.js` still binding `127.0.0.1:3000`.
- Sections §1.1 Executive Summary, §1.2 System Overview (including its runtime flowchart at §1.2.2.3), §1.3 Scope and §1.4 References of this specification — the value drivers, measurable objectives, critical success factors, in-scope capabilities and unsupported use cases assembled in §2.5.4.

No external web sources were consulted for this section; every statement traces to the files and runs listed above.


# 3. Technology Stack

## 3.1 Programming Languages

The delivered stack consists of one language, one runtime, one framework and one declared library, all visible in a 24-line entry script and a 14-line manifest. A search of every tracked path for a database driver, cloud SDK, container definition, pipeline file, infrastructure-as-code file, authentication library, monitoring agent or second language returns nothing, so the enterprise reference stack — AWS, Docker, Terraform, GitHub Actions, Python/Flask, Auth0, MongoDB, LangChain, React, React Native, Swift, Kotlin, Objective-C and Electron — has no presence in this repository and is not described below as though it did. Where a dimension has no technology, the sub-section states that and gives the search that establishes it.

### 3.1.1 Language Inventory by Component

| Component | Tracked file | Language, dialect and module format | Evidence |
|---|---|---|---|
| HTTP service — runtime entry point | `server.js` (24 lines) | JavaScript in the CommonJS module format, restricted to syntax Node.js executes natively: `const` declarations, arrow functions, one template literal | `server.js:1-24`; no `"type"` field in `package.json`, so `.js` resolves as CommonJS |
| npm package manifest | `package.json` (14 lines) | JSON | `package.json:1-14` |
| Dependency lock | `package-lock.json` (13 lines) | JSON, npm `lockfileVersion` 3 | `package-lock.json:1-13` |
| Repository documentation | `README.md`, three Markdown files under `blitzy/documentation/` | Markdown — non-executable, contributes no language to the stack | `git ls-files` |

No second programming language exists in the branch. `git ls-files` matched against the extensions and filenames `.ts`, `.tsx`, `.py`, `.go`, `.java`, `.rs`, `.rb`, `.php`, `.cs`, `.swift`, `.kt`, `.m`, `.yml`, `.yaml`, `.toml`, `Dockerfile` and `.tf` returns no file, and the branch tracks no dotfile of any kind. The divergent `main` branch at `edfc6e8` adds one further CommonJS JavaScript file, `userService.js` — a nine-line module exporting `getUser(id)` — which is not present on this branch and contributes no technology here.

The language boundary has narrowed across the delivery. At `9a12e26`, `server.js:1` opened with `require('http')` and the service was written directly against a Node.js built-in. The delivered file's only import is the package specifier `require('express')` (`server.js:1`); project-authored code no longer references a built-in module at all. Node's `http` module remains the substrate, required inside Express instead (`node_modules/express/lib/application.js:19`).

```mermaid
flowchart TB
    subgraph Source["Project-authored source"]
        Srv["server.js<br/>24 lines, CommonJS"]
        Pkg["package.json<br/>express ^5.0.0"]
    end

    subgraph Install["Install time only"]
        Npm["registry.npmjs.org"]
        Tree["express 5.3.0<br/>68 installed packages"]
    end

    subgraph NodeRuntime["Node.js v22.23.5 process"]
        Loader["CommonJS loader"]
        HttpModule["node:http built-in"]
        Socket["node:net listener<br/>127.0.0.1:3000"]
        Stdout["console to stdout<br/>one readiness line"]
    end

    subgraph ExpressApp["express 5.3.0 application"]
        Factory["express() factory"]
        Routes["router: GET / and GET /good-evening"]
        Fallback["finalhandler: default 404"]
    end

    Harness["Same-host integration harness"]

    Pkg -->|"npm install"| Npm
    Npm --> Tree
    Tree --> Factory
    Srv --> Loader
    Loader --> Factory
    Factory --> Routes
    Routes -->|"no matching path"| Fallback
    Harness -->|"HTTP/1.1"| Socket
    Socket --> HttpModule
    HttpModule --> Factory
    Srv --> Stdout
```

### 3.1.2 Language Selection Criteria and Justification

The checkout records no language decision record. The criteria below are the ones the code, the manifest and the history actually satisfy.

| Criterion | How the checkout satisfies it | Evidence |
|---|---|---|
| Platform fit | The manifest describes the project as "Hello world in Node.js"; JavaScript is the only language the Node.js runtime executes without an added toolchain | `package.json:4` |
| Single-language economy | The entry script, the manifest and the lock are the only code-bearing files; there is no interop boundary, no FFI, no generated binding and no cross-language build orchestration | `git ls-files` (7 tracked files) |
| Module-format compatibility with the dependency | The manifest declares no `"type": "module"`, so `.js` is CommonJS; `require('express')` (`server.js:1`) loads Express, whose entry point is itself CommonJS (`node_modules/express/index.js`) | `package.json:1-14`, `server.js:1` |
| No transpilation requirement | Only syntax Node.js executes directly is used — `const` (`server.js:3-6, 20`), arrow functions (`server.js:8, 14, 22`), a template literal (`server.js:23`). No `tsconfig.json`, Babel or bundler configuration is tracked, and none of those packages is a dependency | Verified on Node.js `v22.23.5`; `package.json:11-13` |
| Deliberate absence of static typing | No `typescript` dependency, no `tsconfig.json`, no `devDependencies` of any kind | `package.json:1-14` |
| Smallest language surface for a fixture | The README assigns the project a single role — a test target for a "backprop integration" — and the two replies are plain-text constants, which need no compiler, no type system and no framework scaffolding | `README.md:2`, `server.js:8-18` |

The one substantive trade-off accepted is untyped code. Nothing in the branch checks the type or shape of the `express` application, the Node `http.Server` handle returned by `app.listen` (`server.js:20`), or either handler's response writes; mistakes surface only when the process runs. The branch compensates with nothing — there is no linter, no type checker and no test (`package.json:7`), so `node --check server.js` (which parses without executing) is the entire language-level gate.

### 3.1.3 Language Constraints and Dependencies

| Constraint | Value and consequence | Evidence |
|---|---|---|
| Node.js version floor | Implied but not declared. `package.json` has no `engines` key, so the only floor is the dependency's: `express@5.3.0` declares `engines.node >= 18`. An older runtime fails inside Express rather than at install time, because npm has no manifest constraint to warn against | `package.json:1-14`; installed `express/package.json` `engines` field |
| Verified runtime | Node.js `v22.23.5`, npm `11.21.3` — the pair every statement in this specification was executed against | `node --version`, `npm --version` |
| Node.js 22 support status | Node.js 22 "Jod": released 24 April 2024, Active LTS from 29 October 2024 (`v22.11.0`), Maintenance LTS from 21 October 2025, end-of-life 30 April 2027. It was in Maintenance LTS at the time of verification; the Active LTS line was Node.js 26 "Lithium" (from 28 October 2026) | Node.js release schedule |
| Range admits end-of-life runtimes | `>= 18` permits Node.js 18 (end-of-life 30 April 2025) and Node.js 20 (end-of-life 30 April 2026), both past support at the time of verification. Nothing in the manifest narrows this | Installed `express/package.json`; Node.js release schedule |
| npm version floor | `lockfileVersion` 3 requires npm 7 or newer; verified npm `11.21.3` | `package-lock.json:4` |
| Globals used by project code | One: `console`, for the readiness line (`server.js:23`). No `process`, `Buffer`, `fs` or `global` reference exists in the branch | `server.js:1-24` |
| Language-level security surface | The single import is `express` (`server.js:1`). No `eval`, `Function` constructor, dynamic `require`, `fs`, `child_process`, `process.env`, `fetch` or HTTP client appears in the branch, and neither handler reads `req`, so no request-derived value reaches a sink | `server.js:1-24`; keyword search across all four code and configuration files |
| Framework-generated artefacts that the language choice inherits | Express adds `X-Powered-By: Express` to every response (set at `node_modules/express/lib/application.js:161`, verified on all three probed responses), and its default final handler renders the requested path into an HTML error body — verified for `GET /nope` as a 143-byte `text/html; charset=utf-8` document containing `<pre>Cannot GET /nope</pre>`. Neither is disabled anywhere in the branch | Verified probe of `node server.js` |
| Verification tooling | None. `node --check server.js` exits 0 and is the whole available check; `npm test` prints `Error: no test specified` and exits 1 by design | Verified; `package.json:7` |


## 3.2 Frameworks & Libraries

The system uses exactly one framework and declares no supporting library. Everything else the process needs — the listener, the socket, the HTTP/1.1 parser, the event loop — comes from Node.js itself.

### 3.2.1 Core Framework — Express 5

| Attribute | Value | Evidence |
|---|---|---|
| Package | `express` | `package.json:11-13` |
| Declared range | `^5.0.0` — any 5.x release at or above 5.0.0 | `package.json:12` |
| Resolved version | `5.3.0`, the npm `latest` dist-tag at verification; two independent probe installs both resolved it | `npm view express dist-tags`; probe installs |
| Release dates | `5.0.0` published 10 September 2024; `5.3.0` published 9 October 2026; intermediate 5.x releases `5.0.1`, `5.1.0`, `5.2.0`, `5.2.1` | npm registry publish times |
| Licence | MIT | Installed `express/package.json` |
| Runtime floor | `engines.node >= 18` | Installed `express/package.json` |
| Direct dependencies | 28 | Installed `express/package.json` |
| Installed footprint | 68 top-level packages in `node_modules/` | Probe install |
| Support status | Express lists 5.x as "ongoing" with no published end-of-life date | Express version support page |
| Role in this system | Path routing for two `GET` routes, the `listen` wrapper, and the default `404` handler | `server.js:6-20` |

**Framework surface actually used.** The branch calls three Express members and inherits a fourth behaviour it never registered.

| Member | Location | What it does here |
|---|---|---|
| `express()` | `server.js:6` | Creates the single application; the factory signature takes no options |
| `app.get(path, handler)` | `server.js:8`, `server.js:14` | Registers `/` and `/good-evening`; no other verb, path parameter or wildcard is registered |
| `app.listen(port, hostname)` | `server.js:20` | Returns a `node:http` `http.Server`; Express implements it as `http.createServer(this)` then delegates to `server.listen` (`node_modules/express/lib/application.js:598-601`) |
| Default final handler | Not registered — emergent | Express passes unmatched requests to `finalhandler` (`node_modules/express/lib/application.js:16`), which produced the verified `404` with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` |

One Express behaviour is deliberately avoided. Express wraps a trailing `app.listen` callback with `once()` and registers it on the server's `error` event as well as `listening` (`node_modules/express/lib/application.js:602-604`), so a bind failure would announce readiness. Commit `a36702e` therefore attaches the readiness line to `server.once('listening', …)` (`server.js:22-24`) — a plain Node `http.Server` event, not an Express API.

**Framework surface not used.** The branch contains no `app.use`, no `app.set`, no router module, no template engine, no static-file middleware, no body parser, no compression, no cookie or session handling, no cross-origin handling, no rate limiter and no error-handling middleware. Both handlers also bypass Express's response helpers, writing `res.statusCode`, `res.setHeader` and `res.end` directly (`server.js:9-11`, `server.js:15-17`). Consequently most of the installed tree is inert: of the middleware-oriented packages that ship with Express, only the router, the `listen` wrapper, the final handler and the step that sets `X-Powered-By: Express` (`node_modules/express/lib/application.js:161`) execute for these two routes.

**Justification.** At `9a12e26` the service was one `http.createServer` callback that answered every request identically. Adding a second reply with its own path against the built-in module means branching on `req.url` inside that single handler; with Express it is one `app.get` registration, and the first reply stayed byte-identical through the move (commit `59dcfa5`). Express also supplied two behaviours the change needed without project code: distinct per-path replies, and a `404` for everything unpublished (F-003 in §2.1). The costs the choice carries are recorded in the same commit: 28 direct dependencies and 68 installed packages where the predecessor had none, an `X-Powered-By: Express` header on every response, a framework-generated HTML error body, and a Node.js 18 floor that the manifest does not state. Those are accepted because the project is a fixture rather than a product — `README.md:2` directs that it not be modified further.

### 3.2.2 Supporting Libraries

None are declared or imported. `package.json:11-13` is the manifest's only dependency section, and `server.js:1` is the branch's only `require` statement.

| Capability | Library used | Status in the branch |
|---|---|---|
| HTTP routing | `express` `5.3.0` | The sole declared dependency |
| Configuration | None | Host and port are literals (`server.js:3-4`); no `process.env` reference, no config file, no argument parsing |
| Logging | None | One `console.log` on the `listening` event (`server.js:22-24`); no logger package, no structured output |
| Request validation or serialisation | None | Neither handler reads `req` (`server.js:8-18`) |
| Templating | None | Replies are string literals passed to `res.end` (`server.js:11, 17`) |
| Outbound HTTP or SDK client | None | No HTTP client, no `fetch`, no SDK import anywhere in the branch |
| Authentication or cryptography | None | No credential, token, JWT, OAuth, session or hashing code exists |
| Testing | None | The only npm script prints `Error: no test specified` and exits 1 (`package.json:7`); no `jest`, `mocha`, `vitest` or `tap` dependency |
| Linting, formatting, type checking | None | No linter or type-checker dependency or configuration file is tracked |

The 28 packages that Express depends on arrive transitively (enumerated in §3.3.3). Their inclusion in `node_modules/` does not make them part of this system's design: no project code imports them, and the branch mounts none of their middleware.

### 3.2.3 Runtime Platform and Node.js Built-in Modules

Node.js is the platform, and its built-in `http` module still serves every request — the migration changed the framework above it, not the transport below it. Express reaches the built-in from `node_modules/express/lib/application.js:19` and creates the server from it at line 598. Project code touched `http` directly at `9a12e26`; the delivered `server.js` imports no built-in module at all.

The built-in modules Express itself requires are `node:http`, `node:events`, `node:net`, `node:path`, `node:fs`, `node:querystring` and `node:buffer`. The only Node.js global the branch uses is `console` (`server.js:23`).

| Transport and header property | Verified value on the running service |
|---|---|
| HTTP version | `1.1` |
| Listener | One process, one socket, `127.0.0.1:3000` |
| Connection reuse | `Connection: keep-alive` with `Keep-Alive: timeout=5` |
| Transport security | Absent — no `https` module, no certificate, no TLS option; the service speaks cleartext HTTP on loopback |
| Published-route headers | `X-Powered-By: Express`, `Content-Type: text/plain`, `Content-Length`, `Date`, `Connection`, `Keep-Alive` |
| `404` headers | The same set plus `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` |
| Caching headers | None — no `ETag`, `Cache-Control` or `Last-Modified` on any verified response |
| Process supervision and proxying | Absent — no reverse proxy, load balancer, cluster worker or process manager in the branch |

### 3.2.4 Compatibility Requirements

| Requirement | Constraint | Declared where | Enforcement in this repository |
|---|---|---|---|
| Node.js | `>= 18` | Only in the dependency (`express@5.3.0` `engines`); `package.json` declares no `engines` | None — nothing fails fast on an unsupported runtime, and the floor admits Node.js 18 and 20, both end-of-life at verification |
| npm | `>= 7` for `lockfileVersion` 3 | `package-lock.json:4` | The lockfile format itself; verified npm `11.21.3` |
| Express | `^5.0.0`, resolving to the newest 5.x at install time | `package.json:12` | npm resolution at install; the tracked lockfile pins nothing because it records no `express` entry |
| Hardware or OS specifics | None declared | — | The branch contains no compile step, no `node-gyp` invocation, no platform-conditional code and no OS-specific path; the only host assumption is a loopback socket on port 3000 |
| Verified working combination | Node.js `v22.23.5`, npm `11.21.3`, `express@5.3.0` | — | Probe run of `node server.js` and three HTTP requests |


## 3.3 Open Source Dependencies

One open-source package is declared; 68 packages are installed as a result. Both numbers are verifiable from the checkout, and the gap between them is the first thing an implementer needs to know about this dependency set.

### 3.3.1 Declared Dependencies

| Manifest field | Content | Evidence |
|---|---|---|
| `dependencies` | `{ "express": "^5.0.0" }` — one entry, one package | `package.json:11-13` |
| `devDependencies` | Absent | `package.json:1-14` |
| `peerDependencies` | Absent | `package.json:1-14` |
| `optionalDependencies` | Absent | `package.json:1-14` |
| `bundledDependencies` | Absent | `package.json:1-14` |
| `package-lock.json` `packages` map | The root entry `""` only — no `express` node, no `resolved` URL, no `integrity` hash | `package-lock.json:6-12` |
| Dependency declarations in project code | One: `require('express')` at `server.js:1` | `server.js:1` |

The manifest and the lockfile disagree: the manifest declares `express`, the lockfile records none. Every install consequence in §3.3.2 follows from that single fact.

### 3.3.2 Registry, Version Ranges and Resolution

The registry is the public npm registry (`registry.npmjs.org`). No `.npmrc` is tracked, no scoped or private registry is configured, no authentication token exists, no vendored copy of `express` sits in the branch, and no other registry appears in any tracked file.

| Aspect | Detail |
|---|---|
| Declared range | `^5.0.0` — a caret range admitting any 5.x release at or above 5.0.0 and below 6.0.0 |
| Resolution at verification | `5.3.0`, the npm `latest` dist-tag (`latest-4` is `4.22.3`) |
| Reproducibility from the manifest | None. A caret range resolved at install time can pick up a later 5.x and a different transitive tree; the lockfile would pin the tree but contains no `express` entry |
| When the registry is contacted | Install time only. No code path in the branch opens a network connection, so a running process needs no registry access and no credential |

```mermaid
flowchart LR
    Start["Checkout: package.json declares express ^5.0.0<br/>package-lock.json records no express node"]
    Choose{"Install command"}
    Fail["npm ci<br/>exit 1, EUSAGE<br/>Missing: express@5.3.0 from lock file"]
    Rewrite["npm install<br/>resolves express 5.3.0<br/>updates the tracked package-lock.json"]
    Preserve["CI=true npm install --no-package-lock<br/>exit 0, express 5.3.0, 68 packages<br/>lockfile byte-identical"]
    Ready["Runnable service, Node.js 18 or newer"]

    Start --> Choose
    Choose -->|"lockfile-driven"| Fail
    Choose -->|"plain"| Rewrite
    Choose -->|"documented path"| Preserve
    Rewrite --> Ready
    Preserve --> Ready
```

| Install command | Verified or documented outcome | Consequence for a build |
|---|---|---|
| `npm ci` | Verified failure: `npm error code EUSAGE`, "Missing: express@5.3.0 from lock file", with `accepts@2.0.0`, `body-parser@2.4.0` and `content-disposition@2.0.1` also reported missing | The lockfile cannot be used to install; no pipeline may rely on `npm ci` |
| `npm install` | Resolves `express@5.3.0`; npm maintains the lockfile, which would add the missing entries to the tracked file | Rewrites a tracked file the delivery was required to leave unchanged |
| `CI=true npm install --no-package-lock` | Verified: exit 0, `express@5.3.0`, 68 top-level packages, MD5 of `package-lock.json` identical before and after (`158033d2354b83cdca5cfb1e4f8fcef7`), npm reported "found 0 vulnerabilities" | The documented install path; it is the only one that both installs and preserves the tracked tree |

### 3.3.3 Transitive Dependency Footprint

`express@5.3.0` declares 28 direct dependencies, and installing it puts 68 top-level packages into `node_modules/`.

| Direct dependency | Declared range | | Direct dependency | Declared range |
|---|---|---|---|---|
| `accepts` | `^2.0.0` | | `merge-descriptors` | `^2.0.0` |
| `body-parser` | `^2.3.0` | | `mime-types` | `^3.0.0` |
| `content-disposition` | `^2.0.1` | | `on-finished` | `^2.4.1` |
| `content-type` | `^2.0.0` | | `once` | `^1.4.0` |
| `cookie` | `^0.7.1` | | `parseurl` | `^1.3.3` |
| `cookie-signature` | `^1.2.1` | | `proxy-addr` | `^2.0.8` |
| `debug` | `^4.4.0` | | `qs` | `^6.16.0` |
| `depd` | `^2.0.0` | | `range-parser` | `^1.2.1` |
| `encodeurl` | `^2.0.0` | | `router` | `^2.2.0` |
| `escape-html` | `^1.0.3` | | `send` | `^1.1.0` |
| `etag` | `^1.8.1` | | `serve-static` | `^2.2.0` |
| `finalhandler` | `^2.1.0` | | `statuses` | `^2.0.1` |
| `fresh` | `^2.0.0` | | `type-is` | `^2.1.0` |
| `http-errors` | `^2.0.0` | | `vary` | `^1.1.2` |

Of those 68 installed packages, the ones on this system's request path are few: the router that matches the two `app.get` registrations, `finalhandler` (and its own dependencies) for the `404`, and the application initialisation that sets `X-Powered-By`. The remainder — body parsing, static-file serving, content negotiation, range handling, proxy-address handling, cookie signing — is installed but never invoked, because the branch mounts no middleware and both handlers bypass Express's response helpers.

### 3.3.4 Licensing

The installed tree was scanned package by package: 63 packages are MIT, 4 are ISC and 1 is BSD-3-Clause — all permissive, with no copyleft licence present. `express@5.3.0` itself is MIT, and the project declares MIT for itself (`package.json:10`), matching the licence of the delivery's dependency.

No `LICENSE` file is tracked in the branch; the project's licence is declared only in `package.json:10`. No licence report, attribution file, software bill of materials or licence-scanning configuration exists, so the permissive composition above is an observation about the tree resolved at verification rather than a control the repository enforces.

### 3.3.5 Integrity, Audit and Supply-Chain Posture

| Control | State in this repository |
|---|---|
| Lockfile integrity for `express` | Absent — the lockfile holds no `resolved` URL and no `integrity` hash for any package (`package-lock.json:1-13`) |
| Version pinning | Not pinned — the manifest uses a caret range and the lockfile pins nothing, so the installed tree is not reproducible from tracked files alone |
| Vulnerability audit in the pipeline | No pipeline exists; no audit result is recorded in the branch. The one audit signal observed was npm's own "found 0 vulnerabilities" line during the verified install |
| Runtime egress | None — no outbound connection, so a compromised package could only act within the process, and no request-derived data reaches any code path in either handler |
| Dependency surface | One direct package from one public registry; the entire external trust boundary of the build is that registry |
| Runtime version guard | None — the manifest declares no `engines`, so the Node.js 18 floor comes only from Express's own field |
| Working-tree hygiene around installs | No `.gitignore` is tracked and `node_modules/` is absent from the checkout, so a local install adds an untracked dependency tree to the working copy |


## 3.4 Third-Party Services

The system integrates with exactly one third-party service — the public npm registry — and only at install time. At runtime the process opens no outbound connection of any kind: `server.js:1` is the branch's only import, and a keyword search of all four code and configuration files for HTTP clients, SDKs, credentials, agents and cloud endpoints returned that single line and nothing else.

### 3.4.1 External APIs and Integrations

| Integration | Direction | Endpoint and mechanism | Authentication | Lifetime |
|---|---|---|---|---|
| Public npm registry | Outbound | `https://registry.npmjs.org/`, npm's default registry, used by npm to resolve `express ^5.0.0` | None — no token, no `.npmrc`, no scoped-registry configuration | Install time only |
| The "backprop integration" named by the README | Inbound | The external harness sends `GET /` and `GET /good-evening` to `127.0.0.1:3000`; the repository ships no client, no schema and no schedule for it | None | Runtime |

| Category | Present | Evidence |
|---|---|---|
| Outbound HTTP or REST API calls | No | No HTTP client, no `fetch`, no `axios`, no URL literal anywhere in the branch (`server.js:1-24`) |
| Webhooks or event submission | No | No outbound request path exists |
| Message broker, queue or stream | No | No client library and no broker configuration |
| Payment, identity or SaaS API | No | No SDK dependency, no credential reference |
| Content delivery or asset service | No | Replies are string literals (`server.js:11, 17`) |

### 3.4.2 Authentication and Identity Services

None. No Auth0, OAuth, OpenID Connect, SAML, JWT or session component exists in the branch, and no cryptographic library is declared. Concretely:

- No credential is read or stored: the branch contains no `process.env` reference, no `.env` file, no secret literal and no vault or secret-manager client.
- No authentication header is inspected. Both handlers ignore `req` entirely (`server.js:8-18`), so an `Authorization` header, cookie or token has no effect on either reply.
- No transport security: the listener is plain HTTP with no TLS option (`server.js:20`).
- The only access control in the system is the loopback bind, `const hostname = '127.0.0.1'` (`server.js:3`). It is what makes authentication unnecessary, and no configuration path widens it — a run with `HOST=0.0.0.0` still bound loopback.

### 3.4.3 Monitoring, Observability and Cloud Services

| Category | Present | What exists instead |
|---|---|---|
| Monitoring agent or APM | No | The single readiness line `Server running at http://127.0.0.1:3000/` on stdout, emitted once from `server.once('listening', …)` (`server.js:22-24`); stderr is empty on a successful start |
| Metrics exporter or dashboard | No | No metrics endpoint distinct from the two routes; no counter, gauge or histogram anywhere in the code |
| Distributed tracing | No | No trace context, instrumentation hook or agent |
| Log aggregation or shipping | No | `console.log` to the process's stdout is the only sink; no file, syslog or remote destination is configured |
| Error tracking service | No | A bind failure surfaces as Node.js's unhandled-error report and exit code 1 |
| Cloud platform services (AWS, Azure, GCP) | No | No provider SDK, no managed-service endpoint, no metadata-service call, no infrastructure-as-code file |

Because nothing in the branch names a cloud provider, the runtime requirement is only Node.js 18 or newer and a loopback socket on port 3000. That makes the process host-agnostic, but it also means the deployment target, the supervision model and the observability stack are all decided outside this repository — the Project Guide records "how the server is started, supervised and reached" as one of the four open decisions.

### 3.4.4 Integration Implications

- **Build-time dependency on the registry.** A fresh or offline build cannot produce `node_modules/` without access to `registry.npmjs.org` or a mirror of it, and because the tracked lockfile records neither `resolved` URLs nor `integrity` hashes, a mirror or cache would have to be configured out of band.
- **No runtime third-party dependency.** Every response is computed in-process from a literal, so third-party availability cannot affect a request and there is no outbound credential to rotate.
- **No telemetry means detection is external.** Failures — a wrong reply, a taken port, a crashed process — are visible only to the operator who started it and to the consuming harness. That is consistent with the project's stated role as a fixture rather than a service with an availability target, and it is the reason §1.2.3.3 records no KPIs.


## 3.5 Databases & Storage

The system has no database, no cache and no storage service. Nothing is read from disk, nothing is written anywhere, and no data outlives a request. This is not a gap in the documentation: the manifest declares one dependency, the branch's only import is `express`, and no connection string, schema, migration or data-access module exists in any tracked file.

### 3.5.1 Data Store Inventory

| Category | Present | Evidence |
|---|---|---|
| Primary database (relational, document or embedded) | No | `package.json:11-13` declares one dependency; no driver, URI, connection string, schema or migration file is tracked |
| Secondary, analytical or search store | No | No client library and no configuration; no batch, job or query code exists |
| External cache (Redis, Memcached) | No | No client dependency; no cache configuration |
| In-process cache | No | No cache object, map or memoisation in `server.js:1-24` |
| Object or blob storage | No | No `fs` or storage-client use in project code, and no path literal in the branch |
| Message broker, queue or stream | No | No client dependency and no producer or consumer code |
| File-based persistence | No | `server.js` performs no filesystem operation; its only import is `express` |

### 3.5.2 Persistence Strategy as Implemented

The system's entire data set is compiled into the source.

| Item | Kind | Location | Lifetime |
|---|---|---|---|
| `'Hello, World!\n'` | String literal | `server.js:11` | Process lifetime |
| `'Good evening\n'` | String literal | `server.js:17` | Process lifetime |
| `'127.0.0.1'`, `3000` | Module constants | `server.js:3-4` | Process lifetime |
| `app`, `server` | Object references (Express application, `node:http` server) | `server.js:6`, `server.js:20` | Process lifetime |

| Property | Consequence |
|---|---|
| Per-request state | None. Neither handler reads `req`; each request is answered entirely from a literal, so two requests cannot influence one another |
| Durability | Not applicable. A restart loses nothing because nothing accumulated, and there is no backup, restore, replication or retention obligation |
| Consistency | Not applicable. No transaction, isolation level or schema-versioning concept exists |
| Data volume growth | None. Memory use per request is the connection itself; the process's own footprint is fixed at startup |
| Schema evolution | Not applicable, so no migration step exists in any deploy path |
| Request data capture | None. No query parameter, header, cookie or body reaches any variable, so the system holds no personal, sensitive or business data |

### 3.5.3 Caching

No caching layer exists, at either the application or the HTTP layer. The verified responses to `GET /` and `GET /good-evening` carry `X-Powered-By`, `Content-Type`, `Content-Length`, `Date`, `Connection` and `Keep-Alive` only — no `ETag`, no `Cache-Control` and no `Last-Modified`, so no client or intermediary is given a caching instruction. The cache-related packages that arrive transitively with Express (`etag`, `fresh`) are installed but not exercised, because both handlers terminate the response with `res.end` and bypass Express's response helpers (`server.js:11`, `server.js:17`).

### 3.5.4 Storage Implications for Operations

- **Deployment carries no data.** The artefact is code only, so there is no data migration, no seed step and no restore path to document.
- **Statelessness does not make this horizontally scalable.** Each request is independent of every other, but a second instance still cannot run on the same host because port `3000` is a literal (`server.js:4`) and the bind is loopback (`server.js:3`). Capacity is bounded by the single listener, not by shared state.
- **Persistence would be a manifest-level change.** A future store would add the delivery's second declared dependency and its first outbound connection — both of which the branch's single-dependency, no-egress posture currently excludes, and `README.md:2` directs that the project not be modified.


## 3.6 Development & Deployment

Development of this system needs a Node.js runtime and an npm client; deployment needs a host that will run a foreground process. No build system, container image, pipeline or infrastructure definition exists in the branch, and this sub-section states what each of those absences means operationally rather than describing tooling that is not there.

### 3.6.1 Development Toolchain

| Tool | Version | Role in this repository | Evidence |
|---|---|---|---|
| Node.js | `v22.23.5` verified | Executes `server.js`; `node --check server.js` is the only available check | `node --version`; `node --check server.js` exits 0 |
| npm | `11.21.3` verified | Installs the single dependency; provides the `test` script and the implicit `start` fallback | `npm --version` |
| Git | Branch `abk-8313-qa` at `efe3107`, eight commits, one remote (`origin`) | Source control only; no Git hooks are tracked | `git log`, `git branch -vv` |
| Express | `5.3.0` resolved from `^5.0.0` | The only framework dependency | Probe install |
| Test framework | None | The sole npm script prints `Error: no test specified` and exits 1 by design | `package.json:7` |
| Linter, formatter, type checker | None | No dependency and no configuration file of any kind is tracked | `package.json:1-14`; `git ls-files` |
| Editor or workspace configuration | None | No dotfile is tracked, including no `.gitignore` and no `.npmrc` | `git ls-files` |

Node.js 22 "Jod" entered Active LTS on 29 October 2024 and moved to Maintenance LTS on 21 October 2025, with end-of-life on 30 April 2027; the Active LTS line at verification was Node.js 26 "Lithium". Because `package.json` declares no `engines`, the development toolchain is whatever Node.js version satisfies Express's own floor of 18 — a floor that still admits Node.js 18 and 20, both end-of-life.

### 3.6.2 Build System

There is no build. The delivered artefact is the four tracked source files plus an installed `node_modules/`.

| Build concern | Status | Evidence |
|---|---|---|
| Transpilation | None — no TypeScript, Babel or SWC dependency or configuration | `package.json:1-14` |
| Bundling or minification | None — no webpack, rollup, esbuild or vite configuration | `git ls-files` |
| Code generation or asset pipeline | None | No script, config or output directory exists |
| `build` script | None — `scripts` contains only `test` | `package.json:6-8` |
| Syntax gate | `node --check server.js` exits 0 | Verified |
| Declared entry point | `"main": "index.js"` names a file absent from the branch, so `node .` fails with `Cannot find module …/index.js` | `package.json:5` |
| Start script | None, so `npm start` relies on npm's implicit `node server.js` default | `package.json:6-8` |
| Install-time dependency code execution | None — the resolved 68-package tree contains no package with a `binding.gyp` and no package with a `preinstall`, `install` or `postinstall` script | Scan of the resolved tree |

The absence of a build step is a real property of the stack rather than an omission: nothing in the branch needs compiling, and `server.js` runs exactly as tracked. It also means no build stage exists at which a lint, type check or test could be attached without adding tooling.

### 3.6.3 Containerisation

None. No `Dockerfile`, `.dockerignore`, Compose file, Kubernetes manifest, Helm chart or image reference is tracked, so the reference stack's Docker and Terraform elements have no presence here.

For any future containerisation, three properties of the code constrain the design:

- **Loopback bind.** `server.js:3` binds `127.0.0.1` with no override path (`PORT` and `HOST` were verified ineffective), so a published container port would not reach the listener. Reaching it from outside the container requires host networking, a sidecar, a port forward, or a code change to the literal.
- **Fixed port.** Port `3000` is a literal, so two containers on one host cannot both bind it on a shared network namespace.
- **Unpinned dependency resolution.** Because the tracked lockfile records no `express` entry, an image built from the checkout today would bake whichever 5.x the registry served at build time, and the install command used would decide whether the tracked lockfile is modified.

### 3.6.4 CI/CD

No pipeline exists: no `.github/workflows`, no `.gitlab-ci.yml`, no `Jenkinsfile`, no `.circleci` configuration and no other CI definition is tracked. Should a pipeline be introduced, the following constraints come directly from the branch:

| Pipeline stage | Constraint | Evidence |
|---|---|---|
| Dependency install | Must not use `npm ci` — it fails with `EUSAGE` because the lockfile records no `express` entry; the documented path is `CI=true npm install --no-package-lock`, verified to exit 0 while leaving `package-lock.json` byte-identical | Verified; `package-lock.json:1-13` |
| Quality gate | `npm test` cannot serve as one — it prints `Error: no test specified` and exits 1; no alternative suite, linter or type check exists | `package.json:7` |
| Runtime selection | Must select Node.js 18 or newer; the repository declares no version constraint, so the pipeline is the only place the choice can be enforced | Installed `express/package.json` `engines` |
| Build | No step to run | `package.json:6-8` |
| Deploy | No start script, service unit or deployment manifest to invoke | `git ls-files` |

The install path is the delivery's outstanding automation decision: the Project Guide records "regenerate `package-lock.json` to record `express`, or record `CI=true npm install --no-package-lock` in the pipeline" as an open item of medium priority.

### 3.6.5 Local Run and Verification

| Step | Command | Verified outcome |
|---|---|---|
| Install | `CI=true npm install --no-package-lock` | Exit 0; `express@5.3.0` across 68 packages; tracked `package-lock.json` MD5 unchanged; npm reported "found 0 vulnerabilities" |
| Syntax check | `node --check server.js` | Exit 0 |
| Start | `node server.js` | Stdout `Server running at http://127.0.0.1:3000/`, stderr empty, process stays in the foreground |
| Home route | `curl -i http://127.0.0.1:3000/` | `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n`, HTTP/1.1 |
| Second route | `curl -i http://127.0.0.1:3000/good-evening` | `200`, `Content-Type: text/plain`, `Content-Length: 13`, body `Good evening\n`, HTTP/1.1 |
| Unpublished path | `curl -i http://127.0.0.1:3000/nope` | `404`, `Content-Type: text/html; charset=utf-8`, `Content-Length: 143`, `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff` |
| Test script | `npm test` | Prints `Error: no test specified`, exits 1 |
| Second instance | `node server.js` while the first holds the port | Exits 1 with `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` on stderr and no readiness line |

### 3.6.6 Deployment Posture and Gaps

| Deployment concern | State in this repository |
|---|---|
| Start mechanism | `node server.js` in the foreground; no `start` script, service unit, supervisor or container entrypoint |
| Process supervision and restart | None — after a crash the process stays down until it is started again |
| Graceful shutdown | None — no `SIGTERM` or `SIGINT` handler, no connection draining |
| Health probe | None distinct from the two routes; the readiness line on stdout is the only startup signal |
| Configuration management | None — host and port are literals, and `PORT`, `HOST` and `NODE_ENV` have no effect |
| Secret management | None — no secret, credential or environment value is read |
| Transport security | None — cleartext HTTP on loopback, with no TLS option |
| Header hardening | `X-Powered-By: Express` is sent on every response and is not disabled; the framework's default `404` body reflects the requested path inside a `<pre>` element (escaped by Express), accompanied by `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` |
| Exposure control | The loopback bind at `server.js:3` is the only network restriction, and no configuration path widens it — no inbound request can originate off-host |
| Horizontal scaling | Not available — one process per host because port `3000` is a literal; a second instance fails to bind |
| Environment reproducibility | Partial — Node.js 18+ is required, while the installed dependency tree depends on resolution at install time because nothing pins it |

The stack is therefore complete for its stated purpose and incomplete for production: it needs one runtime, one dependency and one socket, and it has no pipeline, no container, no supervisor, no configuration surface and no telemetry. Which of those gaps matter depends on the deployment decision the Project Guide leaves open, and `README.md:2` — "test project for backprop integration. Do not touch!" — constrains whether any of them may be closed in this repository at all.


## 3.7 References

- `README.md` — the project identity `hao-backprop-test` and the standing directive "test project for backprop integration. Do not touch!" (lines 1-2), which bounds what may be changed to close any technology gap recorded above.
- `package.json` — package identity `hello_world` `1.0.0`, description "Hello world in Node.js" (line 4), the unresolvable `"main": "index.js"` (line 5), the placeholder `test` script (line 7), MIT licence (line 10), the single dependency `express ^5.0.0` (lines 11-13), and the absence of `engines`, `start`, `type`, `devDependencies`, `peerDependencies`, `optionalDependencies` and `bundledDependencies`.
- `package-lock.json` — `lockfileVersion` 3 with a `packages` map containing only the root `""` entry (lines 1-13), establishing that no `resolved` URL, `integrity` hash or `express` node is recorded and that the lockfile disagrees with the manifest.
- `server.js` — the entire executable stack: `require('express')` (line 1), the `127.0.0.1` and `3000` literals (lines 3-4), the `express()` factory (line 6), the `GET /` handler (lines 8-12), the `GET /good-evening` handler (lines 14-18), `app.listen(port, hostname)` (line 20) and the readiness line on `server.once('listening', …)` (lines 22-24).
- `blitzy/documentation/` — the three delivery documents carried on the branch, of which the Project Guide is cited below; the Value Report and `Technical Specifications.md` describe the pre-Express state at `9a12e26` and are not relied on for any claim in this section.
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — §3 open decisions, including the install-path decision (`npm ci` versus recording `CI=true npm install --no-package-lock` in a pipeline) and the decision on how the server is started, supervised and reached; §5 run instructions.
- `node_modules/express/package.json` — resolved version `5.3.0`, MIT licence, `engines.node >= 18`, and the 28 direct dependency names and ranges tabulated in §3.3.3.
- `node_modules/express/index.js` — the CommonJS entry point (`module.exports = require('./lib/express')`), establishing module-format compatibility with the branch's `require` call.
- `node_modules/express/lib/application.js` — line 16 (`finalhandler` require), line 19 (`node:http` require), lines 598-601 (`app.listen` delegating to `http.createServer(this)` and `server.listen`), lines 602-604 (a trailing `app.listen` callback wrapped in `once()` and registered on the server's `error` event), and line 161 (`res.setHeader('X-Powered-By', 'Express')`).
- `node_modules/express/lib/express.js` — the modules Express itself loads (`body-parser`, `node:events`, `merge-descriptors`, `router`, `./application`, `./request`, `./response`), evidencing which built-in modules and transitive packages are reached at application creation.
- `node_modules/` — the resolved 68-package tree: 63 MIT, 4 ISC, 1 BSD-3-Clause; no package declaring `gypfile`; no package with a `preinstall`, `install` or `postinstall` script.
- Git metadata in the checkout — the eight-commit history (`9a12e26`, `296f9d0`, `59dcfa5`, `a36702e`, `4bbe4a1`, `dc66697`, `8cd0011`, `efe3107`), `git ls-files` (7 tracked files, no dotfile, no `.gitignore`), `git branch -vv` and `git remote -v` (`origin` at `https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git`), and `git diff main HEAD` showing `main` at `edfc6e8` with the pre-Express `server.js` and the absent-from-this-branch `userService.js`.
- Runtime verification on the checkout (Node.js `v22.23.5`, npm `11.21.3`) — `npm ls --depth=0` reporting `UNMET DEPENDENCY express@^5.0.0`; `CI=true npm ci` failing with `EUSAGE` and "Missing: express@5.3.0 from lock file"; `CI=true npm install --no-package-lock` exiting 0 with `express@5.3.0`, 68 packages, an MD5-identical `package-lock.json` and npm's "found 0 vulnerabilities"; `node --check server.js` exiting 0; and a probe run of `node server.js` recording HTTP/1.1, `Connection: keep-alive`, `Keep-Alive: timeout=5`, `X-Powered-By: Express`, the two `200` replies with lengths 14 and 13, the `404` with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`, the 143-byte error body `<pre>Cannot GET /nope</pre>`, the single stdout readiness line and empty stderr.
- [web] Node.js Release Working Group, release schedule (github.com/nodejs/Release and nodejs.org/en/about/previous-releases) — Node.js 22 "Jod" Active LTS 29 October 2024, Maintenance LTS 21 October 2025, end-of-life 30 April 2027; Node.js 26 "Lithium" as the Active LTS line from 28 October 2026; Node.js 24 "Krypton" in Maintenance LTS; Node.js 18 end-of-life 30 April 2025 and Node.js 20 end-of-life 30 April 2026.
- [web] npm registry package document for `express` (registry.npmjs.org/express) — dist-tags `latest` = `5.3.0` and `latest-4` = `4.22.3`, publish dates for `5.0.0` (10 September 2024) through `5.3.0` (9 October 2026), and the `engines` field `node >= 18`.
- [web] Express version support (expressjs.com/en/support) and Express 5.x API reference (expressjs.com/en/5x/api.html) — Express 5.x support listed as ongoing with no published end-of-life date, and the Node.js 18 floor for the 5.x line.


# 4. Process Flowchart

## 4.1 System Workflows

The branch holds one executable module — `server.js`, 24 lines — which creates one Express application, registers two `GET` routes, and binds one loopback listener. No other code path exists, so the workflow set is enumerable rather than sampled: four processes carry every outcome the system can produce, and every branch inside them belongs to the Node.js runtime, the Express framework or the operating system kernel, never to project code (`server.js:1-24` contains no `if`, `try`, `catch`, loop or `process.env` reference).

Every statement below rests on `server.js:1-24`, `package.json:1-14`, `package-lock.json:1-13` and `README.md:1-2`, and on executing them under Node.js `v22.23.5` with `express@5.3.0` — the resolution of the `^5.0.0` range declared at `package.json:11-13`. Framework references point into the installed `express@5.3.0` tree; `node_modules/` is not tracked in the branch and is produced only by the install path, so a checkout without it cannot start (see error state `E-2`).

### 4.1.1 Core Business Processes

**Process inventory.** Seven processes exist: four run repeatedly while the process is alive, three are one-shot invocations of a command.

| Process | Trigger | Owner of the outcome | Outcome as verified | Evidence |
|---|---|---|---|---|
| P-1 Serve the home-page contract | `GET` or `HEAD` on `/` | `server.js:8-12` | `200`, `Content-Type: text/plain`, 14-byte body `Hello, World!\n` | `server.js:8-12`, verified |
| P-2 Serve the second published route | `GET` or `HEAD` on `/good-evening` | `server.js:14-18` | `200`, `Content-Type: text/plain`, 13-byte body `Good evening\n` | `server.js:14-18`, verified |
| P-3 Reject everything unpublished | Any unmatched path, or any method other than `GET`/`HEAD`/`OPTIONS` on a published path | Express default final handler | `404 Not Found`, `text/html; charset=utf-8`, 143-byte body containing `<pre>Cannot GET /nope</pre>` | `server.js:8-18` (no fallback registered), `node_modules/express/lib/application.js:154`, verified |
| P-4 Bind the listener and announce readiness | Process start, once per lifetime | `server.js:3-4, 20-24` | One socket on `127.0.0.1:3000`; exactly one 41-byte stdout line | `server.js:20-24`, verified |
| P-5 Answer the automatic `OPTIONS` probe | `OPTIONS` on either published path | Express router's generated options responder | `200`, `Allow: GET, HEAD`, `Content-Length: 9`, `X-Content-Type-Options: nosniff` | `node_modules/router/index.js:178-180, 278-280`, verified |
| P-6 Run the declared test script | `npm test` | Shell | `Error: no test specified`, exit status `1` | `package.json:7`, verified |
| P-7 Resolve the dependency graph | `npm install` at install time | npm | 68 packages installed, `express@5.3.0` resolved, tracked lockfile unchanged under `--no-package-lock` | `package.json:11-13`, `package-lock.json:1-13`, verified |

No eighth process exists. A text search of both code files for scheduling, queue, worker, timer, session, file-system and data-store constructs returns no match; the only executable statements in the repository are the nine steps listed in Section 4.2.1.

**End-to-end user journeys.** Three journeys cover every path a person or machine can take through the system.

*Journey J-1 — start the service and reach readiness.* This is the only journey that brings a running system into existence, and Diagram 4.4.2-B renders it with swim lanes.

| Step | Actor | Action | System result | Evidence |
|---|---|---|---|---|
| 1 | Operator | Issue `node server.js`, or `npm start` — npm synthesises `node server.js` because the manifest declares no `start` script and `server.js` exists | Node.js starts and loads the module | `package.json:6-8`, verified `npm start` output |
| 2 | Node.js module loader | Resolve `require('express')` (`server.js:1`) | From `node_modules/` if installed; otherwise `Cannot find module 'express'`, exit `1`, no readiness line | verified on a copy without `node_modules/` |
| 3 | `server.js` | Evaluate the body: assign `hostname` and `port`, call `express()` | Two literals and one application object; no listener, no I/O | `server.js:3-6` |
| 4 | `server.js` | Register the two `app.get` routes | Two route layers on the application's router; neither handler runs at startup | `server.js:8-18` |
| 5 | `server.js` | Call `app.listen(port, hostname)` with **no** callback | Express builds an `http.Server`, registers no `error` listener, and asks the OS to bind | `server.js:20`, `node_modules/express/lib/application.js:597-606` |
| 6 | OS kernel → `net` | Bind and listen on `127.0.0.1:3000` | On success the server emits `listening`; on a held port it emits `error`, which has no listener and aborts the process (error state `E-1`) | `server.js:20`, verified |
| 7 | `server.js` | The `server.once('listening')` handler writes one line to stdout | `Server running at http://127.0.0.1:3000/` (41 bytes with the newline); the listener is removed after firing, so no second line can appear | `server.js:22-24`, verified |
| 8 | Harness or operator | Read the stdout line, or probe TCP `127.0.0.1:3000` | Readiness established by either signal | verified: stdout capture, `ss -ltnp` showing `LISTEN 127.0.0.1:3000` |
| 9 | Operator | Terminate the process | Port released immediately; keep-alive sockets cut, no drain | `server.js:1-24` (no signal handler, no `server.close`) |

The journey has no graceful exit: nothing in the branch observes `SIGINT`, `SIGTERM` or `SIGHUP`, so step 9 is an abrupt termination and the only recovery is a restart. Environment-provided coordinates do not alter steps 3 or 6 — `PORT=4000 HOST=0.0.0.0 node server.js` still printed the `127.0.0.1:3000` line and bound only port `3000` (verified; `F-004-RQ-002`).

*Journey J-2 — serve one request end to end.* Diagram 4.4.2-A shows the dispatch decision chain and Diagram 4.4.4-A the actor sequence.

| Step | Actor | Action | System result | Evidence |
|---|---|---|---|---|
| 1 | Caller on the same host | Open a TCP connection to `127.0.0.1:3000` | Accepted by the listener; a connection from any other interface is refused by the kernel before the process is involved | `server.js:3-4`, verified |
| 2 | Node.js HTTP parser | Consume the request line and header block | A malformed request line yields `400 Bad Request`, an oversized header block `431`, a stalled header block `408` after ~88.6 s, each with `Connection: close` (error states `E-3`, `E-4`, `E-5`) | verified over raw sockets; `server.js` files the request as a parsed object |
| 3 | Express router | Match method then path against the two registered layers | `GET` on `/` or `/good-evening` matches its own layer; `HEAD` matches through the automatic `HEAD` method the router appends to every `GET` registration | `node_modules/router/lib/route.js:91-93`, `node_modules/router/index.js:270-286`, verified |
| 4 | Route handler | Write three literals: `res.statusCode = 200`, `res.setHeader('Content-Type', 'text/plain')`, `res.end(<literal>)` | The response is complete at the end of the handler; `req` is never read, so query string, headers and body cannot influence the reply | `server.js:9-11, 15-17`, verified with `?x=1` and custom headers |
| 5 | Node.js `ServerResponse` | Serialise the response | Adds `X-Powered-By: Express` (from the framework), `Date`, `Connection: keep-alive`, `Keep-Alive: timeout=5` and, for `GET`, `Content-Length` | verified header capture |
| 6 | Caller | Receive the reply and, if HTTP/1.1, reuse the socket | Three sequential requests observed on one connection; an idle socket is destroyed by the runtime after ~6.0 s with no response | verified |
| 7 | Process | Serve the next request | No state crosses requests: nothing is stored, cached or logged; stdout stays at one line after 60+ requests including 50 concurrent | `server.js:1-24`, verified |

*Journey J-3 — verify the change.* Verification never happens inside the repository: the only declared script fails by design (`package.json:7`), so the journey belongs to the consuming harness. Diagram 4.4.1-A places this boundary explicitly.

| Step | Actor | Action | System result | Evidence |
|---|---|---|---|---|
| 1 | Operator or CI | Check out the branch | Four tracked files; `npm ci` fails against the delivered lockfile (`E-13`), so the install path is `npm install --no-package-lock` | `package-lock.json:1-13`, verified |
| 2 | Operator or CI | Run `npm test` | `Error: no test specified`, exit `1` — a gate that cannot pass | `package.json:7`, verified |
| 3 | Operator | Start the process and await the readiness line (J-1) | One stdout line | `server.js:22-24`, verified |
| 4 | Harness | Assert the contract: `GET /` 14 bytes, `GET /good-evening` 13 bytes, `GET /nope` `404`, non-`GET` `404` | All four hold on the delivered branch | verified; acceptance criteria `F-001-RQ-001` to `F-003-RQ-002` |
| 5 | Operator | Stop the process | Port released | verified |

Step 2 is the documented gap: because no test, lint or type check exists, an edit to `server.js:9-11` or `server.js:15-17` is first observed by the external harness, not by the project (`F-005-RQ-001` in §2.2 and §2.4 identify the same exposure).

**System interactions.** Nine interactions carry the whole system; three rows record interaction classes that do not exist, which matters as much as the others.

| Interaction | Direction | Contract as implemented | Evidence |
|---|---|---|---|
| Caller ↔ listener | Inbound, bidirectional | HTTP/1.1 and HTTP/1.0 over TCP on `127.0.0.1:3000` | `server.js:20`, verified |
| `server.js` → `express` module | Load time, in-process | `require('express')`; unresolvable module aborts startup | `server.js:1`, verified |
| `server.js` → Node `http.Server` | In-process | `app.listen(port, hostname)` builds the server and starts the bind | `server.js:20`, `node_modules/express/lib/application.js:597-606` |
| Express router → route handler | In-process dispatch | One synchronous call per matched request; no middleware chain exists to traverse | `server.js:8-18` (no `app.use`) |
| Express final handler → caller | Outbound response | Default `404` HTML page for every unmatched request | `node_modules/express/lib/application.js:154`, verified |
| Process → stdout | Outbound, once | Exactly one readiness line per process lifetime; request activity adds nothing | `server.js:23`, verified |
| Process → stderr | Outbound, fatal only | Node's unhandled-`error` report and version banner when startup fails | verified (`EADDRINUSE`) |
| npm → `server.js` | Outbound launch | Implicit `node server.js` for `npm start`; `npm test` runs the failing stub | `package.json:6-8`, verified |
| npm → registry | Outbound, install time only | One resolution of `express ^5.0.0` → `5.3.0`, 68 packages | `package.json:11-13`, verified |
| Process → database, cache, broker, file system or remote host | **Absent** | No client, schema, credential or path is referenced anywhere in the two code files | keyword sweep over `server.js` and `package.json` |
| Process → log, metric or trace sink | **Absent** | stdout carries one startup line; no structured logging, metric endpoint or exporter | `server.js:22-24` |
| The "backprop" integration named in `README.md:2` | **External, driven from outside** | The branch supplies the target side only; no client, webhook or SDK code exists here | `README.md:2`, `server.js:1-24` |

**Decision points.** Project code contains no conditional: `server.js:9-11` and `server.js:15-17` are three unconditional writes each. Every decision in the flowcharts therefore belongs to the Node.js runtime, the Express framework or the OS kernel — except `D-8`, which is the one design choice the project itself made.

| # | Decision | Owner | Outcomes | Consequence | Diagram |
|---|---|---|---|---|---|
| D-1 | Can `127.0.0.1:3000` be bound? | OS kernel, surfaced as a `net.Server` event | Bound / `EADDRINUSE` | Readiness line, or fatal abort with exit `1` and no readiness line | 4.4.2-B, 4.4.3-B |
| D-2 | Is `express` resolvable from the module path? | Node.js module loader | Resolved / `MODULE_NOT_FOUND` | App is constructed, or startup aborts at line 1 | 4.4.3-B |
| D-3 | Did the connection originate on loopback? | OS kernel | Accept / refuse | Request reaches the process, or never does | 4.4.1-A |
| D-4 | Is the request framing valid and complete in time? | Node.js HTTP parser and its header timer | Valid / `400` / `431` / `408` | Dispatch to the router, or a runtime error response and a closed connection | 4.4.3-A |
| D-5 | Does the request target match a registered path? | Express router, case-insensitive and non-strict, query discarded | Match / no match | Route candidate, or the default `404` | 4.4.2-A |
| D-6 | Does the method match the route's method set? | Express router (`GET` plus the automatic `HEAD`; `OPTIONS` collected for the generated responder) | Matched / `OPTIONS` responder / no match | Handler runs, or `Allow: GET, HEAD` reply, or `404` | 4.4.2-A |
| D-7 | Is the method `HEAD`? | Node.js `ServerResponse` | Yes / no | Header-only reply with no `Content-Length` header, or headers plus the 14- or 13-byte body | 4.4.2-A |
| D-8 | Is the readiness line gated on the bind, or attached as a trailing `app.listen` callback? | Project decision at `server.js:20-24` | Gated on `listening` (chosen) / callback (rejected) | A bind failure prints nothing; Express 5.3.0 registers a trailing callback on `error` as well, which would have printed a false readiness line | 4.4.2-B |
| D-9 | Which launch command did the operator use? | Operator, and npm when `npm start` is issued | `node server.js` / `npm start` / `node .` | The first two start the same listener; `node .` fails because `main` names an absent file | 4.4.3-B |
| D-10 | Keep the connection alive or close it? | Node.js HTTP server | Keep-alive (HTTP/1.1) / close (HTTP/1.0 or after the idle budget) | Socket reused, or closed and destroyed after ~6.0 s idle | 4.4.5-B |

**Error handling paths.** Fourteen paths reach an error or rejection state. None has a recovery procedure inside the repository: each is either a runtime default response or a fatal abort requiring an operator action. Diagrams 4.4.3-A and 4.4.3-B render the request-time and startup families.

| Error state | Detected by | System response as verified | Recovery | Evidence |
|---|---|---|---|---|
| E-1 Port 3000 already held | OS kernel → unhandled `error` event | stderr `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` behind `node:events:497`, stdout empty, exit `1`, no readiness line | Operator stops the other process; coordinates cannot be changed in code | `server.js:20`, verified |
| E-2 `express` not installed | Node.js module loader at `server.js:1` | stderr `Cannot find module 'express'` with the require stack, exit `1`, no readiness line | Install dependencies with `npm install --no-package-lock` | verified on a copy without `node_modules/` |
| E-3 Malformed request line | Node.js HTTP parser | `HTTP/1.1 400 Bad Request`, `Connection: close`, socket closed | Caller resends well-formed bytes | verified over a raw socket |
| E-4 Header block over the size limit | Node.js HTTP parser | `HTTP/1.1 431 Request Header Fields Too Large`, `Connection: close` | Caller shrinks the header block | verified with a ~20 KB header |
| E-5 Headers not completed in time | Node.js header timer | `HTTP/1.1 408 Request Timeout`, `Connection: close` after ~88.6 s; the router never runs | Caller reconnects | verified over a stalled socket (88 588 ms) |
| E-6 Unrecognised method token | Node.js HTTP parser | `HTTP/1.1 400 Bad Request`, `Connection: close` | Caller sends a standard method | verified with `FROBNICATE /good-evening` |
| E-7 Non-`GET` method on a published path | Express router → default final handler | `404 Not Found` HTML body (`POST`, `PUT`, `DELETE`, `PATCH`, `CONNECT`, `TRACE` all verified `404`) | Caller uses `GET` or `HEAD` | `server.js:8-18`, verified |
| E-8 Unpublished path | Express router → default final handler | `404 Not Found`, `text/html; charset=utf-8`, 143 bytes for `GET /nope`; `HEAD /nope` returns `404` with no body | Caller addresses a published path | `server.js:8-18`, verified |
| E-9 Idle kept-alive connection | Node.js HTTP server | Socket closed with no response after ~6.0 s | Caller opens a new connection | verified (6 005 ms) |
| E-10 Connection from a non-loopback source | OS kernel | Refused before the process is involved | None; the bind cannot be widened | `server.js:3`, `F-004-RQ-002` |
| E-11 Operator terminates the process | OS kernel | In-flight responses cut, port released, no drain | Restart the process and await the readiness line | `server.js:1-24` (no signal handler) |
| E-12 Caller connects while the service is down | Caller's TCP stack | `ECONNREFUSED` at the caller; the process never sees the attempt | Start the process, await the readiness line | verified |
| E-13 `npm ci` against the delivered lockfile | npm | `npm error code EUSAGE` — the manifest and lockfile are out of sync, `Missing: express@5.3.0 from lock file` and eleven transitive entries, exit `1` | Use `npm install --no-package-lock`, or regenerate the lockfile (open decision in the Project Guide) | `package-lock.json:1-13`, verified |
| E-14 Exception raised inside a route handler | — | **Unreachable**: each handler is three literal writes with no I/O, no `await` and no external state, so no `5xx` can originate in project code | Not applicable | `server.js:9-11, 15-17` |

The asymmetry between `E-1` and the four request-time states is the system's defining failure property: all four request-time states are deterministic runtime replies that leave the process healthy, while the startup states (`E-1`, `E-2`) are fatal and unrecoverable from inside the process. `E-14` records the absence of any application-level error surface — there is no `try`, `catch`, four-argument error middleware or `process.on` handler in `server.js`.

### 4.1.2 Integration Workflows

**Data flow between systems.** The integration is one-directional and stateless at the data layer: bytes arrive, are parsed, are discarded, and a fixed reply leaves. Diagram 4.4.4-A shows the flow across actors, with the three sinks that do not exist drawn as absent.

| Data domain | Received | Persisted | Forwarded | Evidence |
|---|---|---|---|---|
| Request line, headers, query string, body | Yes, at the socket; parsed by the runtime into `req` | No | No — `req` is never referenced in either handler | `server.js:8-18`, verified |
| Response payload | Not applicable — a literal per route | No | Yes: 14 bytes for `/`, 13 bytes for `/good-evening` | `server.js:11, 17` |
| Configuration (host, port) | No | No — compiled-in literals | Not applicable; no `process.env`, file or argument read | `server.js:3-4`, verified |
| Readiness signal | Not applicable | Not applicable | Yes: one stdout line, once per process | `server.js:22-24`, verified |
| Telemetry, audit trail, metrics | Not applicable | No | No | `server.js:22-24` is the sole output |
| Dependency metadata | `package.json` at install time | `node_modules/` (untracked) | Registry request for `express ^5.0.0` | `package.json:11-13`, verified |

**API interactions.** The application publishes exactly two endpoints on one base address, and both contracts are constant.

| Contract element | Value as implemented | Evidence |
|---|---|---|
| Base address | `http://127.0.0.1:3000/`; loopback only | `server.js:3-4, 20` |
| Published operations | `GET /` → `200`, `text/plain`, 14-byte body; `GET /good-evening` → `200`, `text/plain`, 13-byte body | `server.js:8-18`, verified |
| Implied operations | `HEAD` on either path (automatic `HEAD` for a `GET` route); `OPTIONS` answered by the router's generated responder with `Allow: GET, HEAD` | `node_modules/router/lib/route.js:91-93`, `node_modules/router/index.js:178-180`, verified |
| Path matching | Case-insensitive and non-strict, query string discarded: `/good-evening/`, `/GOOD-EVENING` and `/good-evening?x=1` all return `200` with the 13-byte body | `server.js:14`, verified; open divergence `F-003-RQ-003` |
| Request model | None — no parameter, schema, header or body is interpreted | `server.js:8-18` |
| Runtime-added headers | `X-Powered-By: Express`, `Date`, `Connection: keep-alive`, `Keep-Alive: timeout=5`; `Content-Length` on `GET` only | verified header capture |
| Headers absent by design | No caching, security, CORS, auth or rate-limit header from project code | verified |
| Error responses | `404` HTML for unmatched path or method; `400`, `408`, `431` from the runtime parser only | verified |
| Authentication, authorisation, transport security | None; the loopback bind is the sole access control | `server.js:3`, `F-004-RQ-002` |

**Event processing flows.** There is no event-driven integration: no producer, broker, subscriber, webhook, queue consumer or emitter constructed by project code. Three event relationships exist inside the process, and their asymmetry governs the failure behaviour.

| Event | Registered by | Consumed | Effect of an occurrence |
|---|---|---|---|
| `listening` on the HTTP server | `server.js:22` via `server.once` | Yes | One stdout readiness line; the listener is removed after firing, so output never grows |
| `request` on the HTTP server | `server.js:20` → `http.createServer(app)`; Express attaches the application as the handler | Yes | Router dispatch, one handler write sequence, completed response |
| `error` on the HTTP server | No listener anywhere — `app.listen` was called without a callback, so Express registers none | **No** | Node.js treats the unhandled event as fatal: stderr report, exit `1` (`E-1`) |
| `error` on an inbound socket | Node.js HTTP server internals | Yes | Socket destroyed; nothing in project code observes it |

There is no message, queue or stream semantics to describe: Express dispatch is synchronous request/response, so no partial-failure compensation, dead-letter path or ordering guarantee applies.

**Batch processing sequences.** No batch process exists — no scheduler, job queue, file ingestion, periodic task, cursor or checkpoint in either code file. Three measured sequences are the closest analogues, and all three are driven from outside the repository.

| Sequence | Result as verified | Owner |
|---|---|---|
| 20 sequential requests from one client | All `200` with the correct bodies; stdout unchanged at one line | External harness |
| 50 concurrent requests (25-way parallelism) | 50 of 50 returned `200`; stdout still one line, stderr empty | External harness |
| One-shot command sequences: `npm test`, `npm ci`, `npm start`, `node .` | `npm test` exit `1`; `npm ci` exit `1` (`E-13`); `npm start` starts the listener; `node .` fails with `MODULE_NOT_FOUND` for the absent `index.js` | Operator or CI |

**Timing and SLA considerations.** The repository records no latency, throughput, availability or retention target, and none is enforced in code (`server.js:1-24`). Every timing figure available is a framework or OS default observed during verification, not a commitment:

| Timer | Observed value | Source of the value |
|---|---|---|
| Bind → readiness line | Same tick as the `listening` event; the line followed a successful bind with no configured delay | `server.js:22-24` |
| Keep-alive idle budget | `Keep-Alive: timeout=5` advertised; socket destroyed at ~6.0 s idle | Node.js HTTP server default |
| Stall before headers | `408 Request Timeout` at ~88.6 s (88 588 ms) | Node.js header/request timer defaults |
| Per-request handler work | No I/O, no `await`, no allocation beyond a literal; the response closes in the same tick | `server.js:9-11, 15-17` |

**Related requirements.** The workflows above implement `F-001-RQ-001` to `F-001-RQ-003` (home route contract), `F-002-RQ-001` to `F-002-RQ-003` (second published route), `F-003-RQ-001` to `F-003-RQ-003` (rejection, with `F-003-RQ-003` open and unimplemented), `F-004-RQ-001` to `F-004-RQ-003` (fixed coordinates), `F-005-RQ-001` to `F-005-RQ-003` (bind-gated readiness) and `F-006-RQ-001` to `F-006-RQ-003` (dependency and install path, with `F-006-RQ-003` open).


## 4.2 Flowchart Requirements

This sub-section fixes the vocabulary the diagrams in Section 4.4 use: the node identifiers, the boundaries they draw, the error states they terminate in, and the validation rules they annotate. Because project code contains nine executable statements and no conditional, the inventory is exhaustive.

### 4.2.1 Flowchart Elements: Start Points, Steps, Decisions and Boundaries

**Start points.** Five entry points exist across the diagrams; three are inside the process, two are command-line invocations.

| Start point | Actor | Node label used in Section 4.4 | Diagram |
|---|---|---|---|
| SP-1 Operator launches the service | Operator with `node server.js`, or `npm start` which npm maps to the same command | `Start: node server.js` | 4.4.1-A, 4.4.2-B, 4.4.4-A |
| SP-2 Caller sends a request | External harness on the same host | `Start: inbound request` | 4.4.1-A, 4.4.2-A, 4.4.4-A |
| SP-3 A connection is accepted by the listener | OS kernel, on an idle server | `ConnAccepted` | 4.4.5-B |
| SP-4 `npm test` is invoked | Operator or CI | `Start: npm test` | 4.4.1-A |
| SP-5 `npm install` is invoked | Operator or CI, before first start | `Start: npm install` | 4.4.2-C, 4.4.4-B |

**End points.** Each diagram terminates in one of six states, and no terminal state has an automatic successor.

| End point | Meaning | Node label | Diagram |
|---|---|---|---|
| EP-1 Response delivered | `200` with `Content-Type: text/plain` and the route's literal body | `EP1: 200 text/plain` | 4.4.2-A, 4.4.4-A |
| EP-2 Request rejected | `404` HTML from the default final handler, or `400`/`408`/`431` from the parser | `EP2: rejected` | 4.4.2-A, 4.4.3-A |
| EP-3 Ready and serving | Listener bound, readiness line written, process awaiting requests | `EP3: ready` | 4.4.2-B, 4.4.1-A |
| EP-4 Fatal startup abort | Exit status `1`, stdout empty, diagnostic on stderr | `EP4: fatal abort` | 4.4.3-B, 4.4.2-B |
| EP-5 Command completed | One-shot command returned a status to the shell | `EP5: command exit` | 4.4.2-C, 4.4.3-B |
| EP-6 Terminated | Process stopped by the operator; sockets cut, port released | `EP6: terminated` | 4.4.5-A |

**Process steps.** All nine executable statements in the repository, in evaluation order. Everything a diagram labels as a process box is one of these nine or a runtime step that carries them.

| Step | Statement | Line | Executes |
|---|---|---|---|
| S-1 | `require('express')` resolves the framework | `server.js:1` | Once, at load |
| S-2 | `hostname = '127.0.0.1'` | `server.js:3` | Once, at load |
| S-3 | `port = 3000` | `server.js:4` | Once, at load |
| S-4 | `express()` creates the application | `server.js:6` | Once, at load |
| S-5 | `app.get('/', handler)` registers the home route; the handler body (`server.js:9-11`) writes status `200`, `Content-Type: text/plain`, then the 14-byte literal | `server.js:8-12` | Registration once; handler per matched request |
| S-6 | `app.get('/good-evening', handler)` registers the second route; the handler body (`server.js:15-17`) writes status `200`, `Content-Type: text/plain`, then the 13-byte literal | `server.js:14-18` | Registration once; handler per matched request |
| S-7 | `app.listen(port, hostname)` builds the `http.Server` and requests the bind | `server.js:20` | Once, at load |
| S-8 | `server.once('listening', …)` registers a one-shot listener | `server.js:22` | Registration once; callback once |
| S-9 | `console.log('Server running at http://127.0.0.1:3000/')` | `server.js:23` | Once, after a successful bind |

Runtime steps that appear as boxes but are not project code: Express dispatch, the generated `OPTIONS` responder, the default final handler, the HTTP parser, the kernel bind, and socket teardown. Each is attributed in Section 4.1 and cited there.

**Decision diamonds.** Each diamond in Section 4.4 corresponds to a row of the decision table in §4.1.1 (`D-1` to `D-10`). The label to use verbatim in the diamond, and the two or three outgoing edges, are:

| Diamond label | Outgoing edges | Diagram |
|---|---|---|
| `D-1: port 3000 bindable?` | yes → `EP3`; no → `EP4 (EADDRINUSE)` | 4.4.2-B, 4.4.3-B |
| `D-2: express resolvable?` | yes → S-2; no → `EP4 (MODULE_NOT_FOUND)` | 4.4.3-B |
| `D-3: loopback source?` | yes → parser; no → connection refused upstream | 4.4.1-A |
| `D-4: framing valid and complete?` | yes → router; no → `400`/`431`/`408` → `EP2` | 4.4.2-A, 4.4.3-A |
| `D-5: path matches a registration?` | yes → `D-6`; no → `404` → `EP2` | 4.4.2-A |
| `D-6: method matched, OPTIONS, or other?` | matched → S-5 or S-6; `OPTIONS` → generated responder; other → `404` → `EP2` | 4.4.2-A |
| `D-7: method is HEAD?` | yes → headers only → `EP1`; no → headers + body → `EP1` | 4.4.2-A |
| `D-8: readiness gated on listening?` | gated → S-9 after bind; callback → false line possible (rejected design) | 4.4.2-B |
| `D-9: which launch command?` | `node server.js` → S-1; `npm start` → S-1; `node .` → `EP4 (missing index.js)` | 4.4.3-B |
| `D-10: keep-alive requested and budget left?` | yes → reuse socket; no → close, destroy at ~6.0 s | 4.4.5-B |

**System boundaries.** Five boundaries are drawn as swim lanes or subgraph walls in Section 4.4. Their names carry meaning because each one is a point where behaviour stops being the project's.

| Boundary | Contains | Crossed by | Enforcement |
|---|---|---|---|
| B-1 External caller | The harness that asserts the contract, and the operator at a shell | An HTTP request entering over TCP; a command invocation | Outside the repository; `README.md:2` names it without specifying it |
| B-2 Host and kernel | Loopback interface, TCP accept queue, port ownership | Socket accept; bind and bind failure; port release on exit | OS kernel; the loopback bind at `server.js:3` is the only policy set |
| B-3 Node.js process | `server.js`, the `http.Server`, the Express application | Module load; `listening` event; `request` dispatch | The process owns S-1 to S-9 and nothing else |
| B-4 Express framework | Router, generated `OPTIONS` responder, default final handler, `app.listen` wrapper | Route matching and `404` generation | Installed at `node_modules/express`; not tracked in the branch |
| B-5 Install boundary | `package.json`, `package-lock.json`, npm and the public registry | The single outbound fetch of `express ^5.0.0` | npm; no credential, registry override or audit |

**User touchpoints.** No user interface exists (`§7.1`). Four touchpoints are all a human has, and each is machine-readable except the stdout line.

| Touchpoint | Actor | What is observed | Evidence |
|---|---|---|---|
| T-1 Readiness line | Operator or pipeline | `Server running at http://127.0.0.1:3000/` on stdout, once; nothing on stderr | `server.js:22-24`, verified |
| T-2 Exit status on startup | Operator or pipeline | `0` while serving; `1` with an stderr report when the bind or module load fails | verified (`E-1`, `E-2`) |
| T-3 Published replies | Harness | Two fixed bodies with `Content-Type: text/plain` | `server.js:8-18`, verified |
| T-4 Rejection replies | Harness | `404` HTML; `400`/`408`/`431` transport errors | verified |

### 4.2.2 Error States, Recovery Paths and Timing Constraints

**Error states as diagram terminals.** Each of the fourteen states in §4.1.1 maps to a terminal node; the recovery column names the only action that clears it, and no state has in-process retry, fallback or compensation.

| Error state | Terminal node | Recovery path | Retry or fallback in code |
|---|---|---|---|
| E-1 `EADDRINUSE` on bind | `EP4 (EADDRINUSE)` | Stop the process holding port 3000, start again | None — no retry, no alternate port |
| E-2 `express` not installed | `EP4 (MODULE_NOT_FOUND)` | `npm install --no-package-lock`, start again | None |
| E-3 malformed request line | `EP2 (400)` | Caller resends well-formed bytes | None |
| E-4 oversized header block | `EP2 (431)` | Caller shrinks the header block | None |
| E-5 stalled headers | `EP2 (408)` at ~88.6 s | Caller reconnects | None |
| E-6 unrecognised method token | `EP2 (400)` | Caller uses a standard method | None |
| E-7 non-`GET` method on a published path | `EP2 (404)` | Caller uses `GET` or `HEAD` | None |
| E-8 unpublished path | `EP2 (404)` | Caller addresses a published path | None |
| E-9 idle kept-alive socket | `D-10` → close, ~6.0 s | Caller opens a new connection | None — no client retry logic exists in the branch |
| E-10 non-loopback source | Upstream of B-2 | Not recoverable without changing the bind | None |
| E-11 operator termination | `EP6` | Restart and await readiness | None — no graceful shutdown, no supervisor |
| E-12 caller connects while down | Upstream of B-2 | Start the service | None |
| E-13 `npm ci` against the delivered lockfile | `EP5 (exit 1, EUSAGE)` | `npm install --no-package-lock`, or regenerate the lockfile | None |
| E-14 handler exception | **No node** — unreachable | Not applicable | Not applicable |

The absence of retry, fallback and circuit-breaker nodes is a property of the code, not an omission from the diagrams: `server.js:1-24` contains no timer, no loop, no `catch` and no second `listen` call, so no retry budget, backoff or fallback branch can be drawn without inventing behaviour.

**Timing constraints to annotate.** The repository sets no latency, availability or retention objective (§1.2.3.3 records that no KPI exists; §2.4.7 `C-010` records the same). The diagrams therefore annotate only observed defaults, and each annotation states its origin so no reader mistakes it for a commitment.

| Annotation text | Value | Origin |
|---|---|---|
| `once per process` | One readiness line; no further output under any load | `server.once` at `server.js:22`, verified |
| `~6.0 s idle` | Kept-alive socket destroyed with no response after ~6 005 ms | Node.js HTTP server default |
| `~88.6 s` | `408 Request Timeout` for headers that never complete (observed 88 588 ms) | Node.js header/request timer defaults |
| `same tick` | Handler work: three literal writes, no I/O, no `await` | `server.js:9-11, 15-17` |
| `no readiness timeout` | If the bind neither succeeds nor errors, nothing is printed and nothing times out | `server.js:20-24` sets no timer |

### 4.2.3 Validation Rules by Step

**Business rules.** Nine rules govern the flows; each constrains a specific step or boundary, and each is checkable against the running server.

| ID | Rule | Where it applies | Enforced by | Evidence |
|---|---|---|---|---|
| BR-1 | The home-page reply is exactly `200`, `text/plain`, 14-byte body `Hello, World!\n` | S-5, per request | Literal writes only | `server.js:9-11`, verified |
| BR-2 | The second route's reply is exactly `200`, `text/plain`, 13-byte body `Good evening\n` | S-6, per request | Literal writes only | `server.js:15-17`, verified |
| BR-3 | No request datum alters either reply | S-5, S-6 | `req` is never referenced | `server.js:8-18`, verified with `?x=1` and custom headers |
| BR-4 | Only the two published paths are served; no fallback route may be registered | D-5 | Absence of a fallback registration | `server.js:8-18`, verified `404` |
| BR-5 | Publishing a new route must not change either existing reply | S-5, S-6 | Review only | `server.js:9-11, 15-17`; §2.3.3 |
| BR-6 | The coordinates `127.0.0.1:3000` are the integration contract and may not be replaced by a fallback port | S-2, S-3, S-7, D-1 | Module literals; no `process.env` | `server.js:3-4`, verified under `PORT`/`HOST` |
| BR-7 | Readiness may be announced only after the port is bound | S-8, S-9, D-8 | `server.once('listening')` rather than an `app.listen` callback | `server.js:20-24`, `node_modules/express/lib/application.js:597-606`, verified |
| BR-8 | The readiness line is emitted at most once per process lifetime | S-8, S-9 | `server.once` | `server.js:22`, verified |
| BR-9 | The tracked `package-lock.json` is not rewritten by a supported install | Install flow | `npm install --no-package-lock` | `package-lock.json:1-13`, verified unchanged |

**Data validation requirements.** None exist in the sense the term usually carries. No request field, header, query string, cookie or body is read, parsed, coerced or checked; there is no schema, no validator, no sanitiser and no parameter capture, because neither registration declares a path parameter (`server.js:8, 14`). The only input handling anywhere in the system is the runtime's own framing check on the request line and header block (`D-4`), which produces `400`, `408` and `431` before any project code runs. The one place where request-derived text reaches an output is Express's default `404` body, which reflects the method and path inside a `<pre>` element; that escaping belongs to the framework, not to the project (`node_modules/express/lib/application.js:154`).

Correction to §4.1.1, Journey J-3: the missing automated check is catalogued as constraints `C-004` and `C-007` in §2.4.7 and as an open delivery decision in §2.4.8 — it is not attached to a functional requirement identifier.

**Authorization checkpoints.** No application-level checkpoint exists: no authentication, session, token, API key, role check or middleware of the project's own (`server.js` contains no `app.use`). The single checkpoint in the system is network-layer and belongs to the kernel.

| Checkpoint | Layer | What it permits | What it refuses | Evidence |
|---|---|---|---|---|
| AZ-1 | OS kernel, on the listener bound to `127.0.0.1` | Connections originating on the same host or sharing its network namespace | Every connection from another interface, before the process is involved | `server.js:3`, verified |
| AZ-2 | Node.js HTTP parser | Request lines and header blocks within the parser's limits | Malformed frames (`400`), oversized header blocks (`431`), incomplete headers (`408`) | verified over raw sockets |

Neither checkpoint inspects identity, and neither can be widened or narrowed without editing `server.js` (`F-004-RQ-002`). Transport security is absent: the listener is plain HTTP, with no TLS options anywhere in the branch.

**Regulatory and compliance checks.** None are recorded or implemented. The package declares the MIT licence (`package.json:10`); no personal, financial or health data is received, stored or transmitted, since no datum is retained in any form; no audit trail, retention rule, consent flow, redaction step or data-residency constraint exists in the checkout, and no diagram therefore carries a compliance gate. The two observability artefacts the system produces — the readiness line and Node's stderr report — contain only the two source literals or the runtime's own diagnostic text (`server.js:23`, verified `EADDRINUSE` output).

**Related requirements.** Business rules `BR-1` to `BR-3` implement `F-001-RQ-001`, `F-001-RQ-002`, `F-002-RQ-001`, `F-002-RQ-002`; `BR-4` implements `F-003-RQ-001` and `F-003-RQ-002` (`F-003-RQ-003`, which would tighten `D-6`, is open and unimplemented); `BR-6` implements `F-004-RQ-001` and `F-004-RQ-002`; `BR-7` and `BR-8` implement `F-005-RQ-001` to `F-005-RQ-003`; `BR-9` implements `F-006-RQ-002` (`F-006-RQ-003` is open).


## 4.3 Technical Implementation

### 4.3.1 State Management

**State inventory.** The system holds four pieces of state, all inside one process, none of them request-derived. Everything else a diagram might label "state" belongs to the Node.js runtime and dies with the connection.

| State | Kind | Created at | Mutated after creation? | Lifetime | Evidence |
|---|---|---|---|---|---|
| Application route table | Two registrations on one Express application | S-5, S-6 (`server.js:8-18`) | No — no `app.use`, no later registration, no dynamic route | Process lifetime | `server.js:6-18` |
| HTTP server handle | `http.Server` bound to `127.0.0.1:3000` | S-7 (`server.js:20`) | Only through the runtime's bind outcome (`error` or `listening`) | Process lifetime | `server.js:20`, verified |
| Readiness listener | One-shot callback registered on `listening` | S-8 (`server.js:22`) | Consumed and removed on first emission | Until the bind succeeds | `server.js:22-24`, verified |
| Socket and request objects | `http.Socket`, `IncomingMessage`, `ServerResponse` | Per connection, per request | Managed entirely by the runtime | Connection, then request | verified keep-alive reuse |

No application state crosses a request boundary. After 60+ requests including 50 concurrent, stdout still held one line and stderr none; both handlers reference only literals, so nothing accumulates.

**State transitions.** Two transition systems exist: the process lifecycle, drawn in Diagram 4.4.5-A, and the per-connection cycle, drawn in Diagram 4.4.5-B.

| # | From | Event | To | Guard | Evidence |
|---|---|---|---|---|---|
| ST-1 | Absent | Operator runs `node server.js` or `npm start` | Loaded | npm resolves the implicit start command | `package.json:6-8`, verified |
| ST-2 | Loaded | `require('express')` resolves | Configured | Module present in `node_modules/` | `server.js:1`, verified |
| ST-3 | Loaded | Module unresolved | Aborted | `E-2` | verified |
| ST-4 | Configured | S-5 and S-6 complete, S-7 calls `listen` | Binding | — | `server.js:8-20` |
| ST-5 | Binding | Kernel grants the bind, `listening` fires | Ready | Port free on `127.0.0.1` | `server.js:20-22`, verified |
| ST-6 | Binding | Kernel refuses, `error` fires unhandled | Aborted | `E-1` | verified |
| ST-7 | Ready | S-9 writes the line; the listener is removed | Serving | Once only | `server.js:22-24`, verified |
| ST-8 | Serving | `request` events | Serving | Stateless: no exit on success or rejection | verified, including after `400`, `431`, `404` |
| ST-9 | Serving | Operator signal | Terminated | No signal handler, no `server.close` | `server.js:1-24` |
| ST-10 | Aborted, Terminated | Operator relaunches | Loaded | Manual only | §2.4.7 `C-006` |

| # | Connection state | Event | Next state | Evidence |
|---|---|---|---|---|
| CT-1 | Accepted | Parser needs more bytes | Reading | verified over raw sockets |
| CT-2 | Reading | Frame complete and valid | Dispatched | verified |
| CT-3 | Reading | Frame malformed, oversized or incomplete | Rejected, then Closed (`400`, `431`, `408`) | verified |
| CT-4 | Dispatched | Route matched | Responded (`200`, headers plus literal) | `server.js:9-11, 15-17` |
| CT-5 | Dispatched | No route or method match | Responded (`404` HTML) | verified |
| CT-6 | Dispatched | `OPTIONS` on a published path | Responded (`Allow: GET, HEAD`) | verified |
| CT-7 | Responded | HTTP/1.1 with keep-alive | Idle, reusable | verified: three requests on one connection |
| CT-8 | Responded | HTTP/1.0, or `Connection: close` | Closed | verified |
| CT-9 | Idle | No new request within the budget | Closed by runtime at ~6.0 s, no response sent | verified (6 005 ms) |

A transition worth naming is `CT-4`/`CT-5` when the request carried a body: the handler never reads `req`, so the parser's framing is what keeps the connection in sync. A `GET /` carrying `Content-Length: 5` and body `HELLO` still returned `200`, and a second request sent on the same socket afterwards was answered correctly (verified) — the unread body neither blocks the reply nor desynchronises the next request.

**Data persistence points.** None. The system writes no file, opens no database, publishes to no queue and keeps no session. The complete list of outputs is one stdout line per process (`server.js:23`) and HTTP responses. The only artefacts of the system on disk come from the install step — `node_modules/`, untracked by the branch — and the tracked `package-lock.json`, which the supported install path leaves byte-identical (`BR-9`, verified). Because nothing is written, there is no migration, backup, recovery-point or consistency model to document, and no diagram in Section 4.4 draws a persistence node.

**Caching requirements.** None are stated and none are implemented. Neither handler sets a caching, validator or expiry header, and Express adds none, so the only headers on a `200` are `X-Powered-By`, `Content-Type`, `Date`, `Connection`, `Keep-Alive` and `Content-Length` (verified; no `Cache-Control`, `ETag` or `Last-Modified` anywhere). No response is memoised, no value is computed, and the two bodies are string literals in the module — there is nothing a cache could save. A caller that caches either reply would observe no difference, because the contract is constant; the repository neither requires nor forbids that.

**Transaction boundaries.** There is no transaction, because there is no transactional resource: no data store connection, no pool, no ORM, no two-phase operation. Two narrower atomicities do hold, and they are what the diagrams can claim:

| Unit | Boundary | Why it is atomic | Evidence |
|---|---|---|---|
| One response | Status, header and body are written by three synchronous statements in the handler and flushed once, so a caller never observes a partially written reply from project code | No `await`, no callback, no I/O between `server.js:9` and `server.js:11` (and `15`–`17`); `Content-Length` is computed from the literal | `server.js:9-11, 15-17`, verified |
| One request | Nothing about a request survives it, so a failure cannot leave partial effects for the next one | Handlers hold no state and mutate nothing shared | `server.js:8-18`, verified after `400`, `431`, `408`, `404` |

Concurrency therefore needs no coordination: a single-threaded event loop serialises handler execution, and because handlers share no mutable state there is no lock, optimistic version or idempotency key in the design. Fifty concurrent requests all returned `200` (verified).

### 4.3.2 Error Handling

**Retry mechanisms.** None exist in project code: `server.js:1-24` contains no timer, loop, `catch` or second `listen` call, so no retry budget, backoff or re-attempt path can be drawn. The failure classes below are the complete set, and none is retried by anything inside the repository.

| Failure class | Retried by the system? | Retried by anyone? | Evidence |
|---|---|---|---|
| Bind failure (`E-1`) | No — the process aborts immediately | Operator restarts after clearing the port | `server.js:20`, verified exit `1` |
| Module resolution failure (`E-2`) | No | Operator installs and restarts | `server.js:1`, verified |
| Malformed or oversized frame (`E-3`, `E-4`, `E-6`) | No | Caller | verified |
| Stalled headers (`E-5`) | No | Caller reconnects | verified at ~88.6 s |
| Unmatched path or method (`E-7`, `E-8`) | No | Caller | verified |
| Idle connection (`E-9`) | No | Caller | verified |
| Handler exception (`E-14`) | Not applicable — unreachable | — | `server.js:9-11, 15-17` |
| `npm ci` mismatch (`E-13`) | No — npm exits `EUSAGE` | Operator switches to the lockfile-preserving install, or regenerates the lockfile | verified |

**Fallback processes.** None exist, and three of the absences are deliberate design constraints rather than gaps.

| Candidate fallback | Present? | Why it is absent | Constraint |
|---|---|---|---|
| Alternate port or host when the bind fails | No | A silent fallback would leave the harness addressing a listener that does not exist, so the process must fail loudly | `BR-6`, `F-004-RQ-002` |
| Catch-all route for an unmatched path | No | A fallback registration would answer paths the project never published, and would break rejection entirely | `BR-4`, `F-003-RQ-001` |
| Default view or error page of the project's own | No | Express's default final handler produces the `404`; the branch registers no error middleware | `node_modules/express/lib/application.js:154` |
| Alternate registry, mirror or vendored dependency | No | npm resolves `express ^5.0.0` from the public registry with no credential or override | `package.json:11-13` |
| Graceful drain on shutdown | No | No signal handler, no `server.close`, so in-flight responses are cut | `server.js:1-24`, `E-11` |
| Supervisor that restarts after a crash | No | No start script, service unit, container definition or process manager in the branch | `§2.4.7` `C-005`, `C-006` |

**Error notification flows.** Notification is minimal and directional: a caller is told only about its own request, and the operator is told only about startup.

| Error | Who is notified | Channel | Content | Evidence |
|---|---|---|---|---|
| `E-1` bind failure | Operator or pipeline | stderr + exit status `1`; stdout stays empty | Node's unhandled-`error` report with `code: 'EADDRINUSE'`, `address: '127.0.0.1'`, `port: 3000` | verified |
| `E-2` missing dependency | Operator or pipeline | stderr + exit status `1` | `Cannot find module 'express'` with the require stack | verified |
| `E-3`, `E-4`, `E-6` bad framing | Caller only | HTTP status line `400` or `431` with `Connection: close` | No body from project code; the connection closes | verified |
| `E-5` stalled headers | Caller only | HTTP `408` with `Connection: close` | None | verified |
| `E-7`, `E-8` unmatched request | Caller only | HTTP `404`, `text/html; charset=utf-8` | Express's HTML page, 143 bytes for `GET /nope`, echoing the method and path inside `<pre>` | verified |
| `E-9` idle connection | Caller only | Silent socket close, no response | None | verified |
| Successful requests | Nobody | — | No access log, metric or trace: stdout stays at one line under load | verified |

Nothing is written to a file, syslog, metric or alert channel, and there is no health endpoint distinct from the two replies — so a process that is running but serving wrong replies is indistinguishable from a healthy one by any in-repository signal. The only operator-visible lifecycle signal is the readiness line, and its absence is what a failed start looks like.

**Recovery procedures.** Four procedures cover every recoverable state; each is an operator action, and none is automated.

| Procedure | Applies to | Steps | Verified outcome |
|---|---|---|---|
| R-1 Clear a port conflict | `E-1` | Identify the process holding `127.0.0.1:3000`, stop it, then rerun `node server.js` and await the readiness line | Second launch after the port was released printed the line and served both routes |
| R-2 Install dependencies | `E-2`, `E-13` | Run `CI=true npm install --no-package-lock` from the repository root, then start the service | Exited `0`, installed 68 packages, resolved `express@5.3.0`, left the tracked lockfile unchanged |
| R-3 Restart after termination | `E-11` | Rerun `node server.js` and await the readiness line; the readiness line fires again because `server.once` is registered at module load | Verified across repeated starts |
| R-4 Recover from a rejected or failed request | `E-3` to `E-9` | Nothing to do inside the system: the process stayed healthy, stdout held one line and stderr none after `400`, `431`, `408` and `404` responses; the caller corrects its request | Verified |

Recovery for the unhandled-`error` class is restart-only — the process exits and nothing brings it back. Since the branch carries no supervisor, a crash leaves the port free and the service down until `R-1`/`R-3` is performed by hand; the Project Guide lists the start, supervision and reach strategy as an open decision (§2.4.8, fourth row).


## 4.4 Required Diagrams

Nine diagrams cover every flow the system has. Each uses the node vocabulary fixed in §4.2.1, draws boundaries `B-1` to `B-5` as swim lanes or subgraph walls, and terminates in one of `EP1` to `EP6`. No diagram shows a retry, fallback, cache or persistence node, because none exists in `server.js:1-24`.

### 4.4.1 High-Level System Workflow

**Diagram 4.4.1-A — The whole system in four swim lanes.**

```mermaid
flowchart TB
    subgraph OperatorLane["Operator or CI - boundary B-1"]
        OpStart["Start SP-1: node server.js<br/>or npm start"]
        OpTest["Start SP-4: npm test"]
        OpRead["Read stdout readiness line"]
        OpStop["Terminate process"]
    end

    subgraph InstallLane["Install boundary B-5 - npm"]
        InstStart["Start: npm install"]
        InstOk["68 packages installed<br/>lockfile unchanged"]
        InstFail["EP4: exit 1, MODULE_NOT_FOUND - E-2"]
    end

    subgraph ProcessLane["Node.js process boundary B-3 with Express boundary B-4"]
        Load["S-1 to S-6: require express,<br/>two literals, application,<br/>two GET registrations"]
        Listen["S-7: app.listen 3000, 127.0.0.1"]
        Gate{"D-1: port 3000 bindable?"}
        Abort["EP4: fatal abort<br/>EADDRINUSE, exit 1"]
        Ready["EP3: ready - S-8 and S-9<br/>one 41-byte stdout line, once"]
        Dispatch{"D-5 and D-6:<br/>path and method match?"}
        Home["S-5: 200 text/plain, 14 bytes"]
        Evening["S-6: 200 text/plain, 13 bytes"]
        Options["OPTIONS responder:<br/>200, Allow GET HEAD"]
        NotFound["EP2: 404 default final handler"]
        Serving["Serving - no state across requests"]
    end

    subgraph CallerLane["External caller - boundary B-1"]
        CallerStart["Start SP-2: inbound request"]
        Loopback{"D-3: loopback source?"}
        Refused["Connection refused upstream<br/>E-10 or E-12"]
        CallerDone["EP1 or EP2: reply received"]
    end

    InstStart --> InstOk
    InstStart -.->|"dependency absent"| InstFail
    InstOk -.->|"node_modules present"| Load

    OpStart --> Load --> Listen --> Gate
    Gate -->|no| Abort
    Gate -->|yes| Ready --> Serving
    Ready --> OpRead
    Serving -->|"operator terminates - E-11"| OpStop
    OpTest --> TestStub["EP5: Error: no test specified, exit 1"]
    TestStub -.->|"nothing gates the two replies - C-004, C-007"| Serving

    CallerStart --> Loopback
    Loopback -->|no| Refused
    Loopback -->|yes| Dispatch
    Dispatch -->|"GET or HEAD on /"| Home
    Dispatch -->|"GET or HEAD on /good-evening"| Evening
    Dispatch -->|"OPTIONS on a published path"| Options
    Dispatch -->|"unpublished path or other method"| NotFound
    Home --> CallerDone
    Evening --> CallerDone
    Options --> CallerDone
    NotFound --> CallerDone
```

Reading notes. The only project-authored decision visible in this view is `D-1`, and even that is the kernel's answer reported through the server's event. Two dashed edges carry the system's structural facts rather than its behaviour: the install boundary feeds the run (`node_modules/` must exist before S-1 can resolve) and the failing `npm test` stub gates nothing, which is why the harness in boundary `B-1` is the only assertion mechanism. `Serving` has no automatic exit — the only outgoing edge is the operator's termination.

### 4.4.2 Detailed Process Flows for Each Core Feature

**Diagram 4.4.2-A — Request dispatch across `F-001`, `F-002` and `F-003`.**

```mermaid
flowchart TB
    subgraph CallerLaneA["Caller - boundary B-1"]
        In["Start SP-2: inbound request"]
        Done["EP1 or EP2: reply received"]
    end

    subgraph HostLaneA["OS kernel - boundary B-2"]
        Loop{"D-3: loopback source?"}
        Refused["Refused upstream - E-10, E-12"]
    end

    subgraph ParserLaneA["Node.js HTTP parser - boundary B-3"]
        Frame{"D-4: framing valid<br/>and complete?"}
        E3["400 Bad Request - E-3 or E-6"]
        E4["431 Request Header Fields Too Large - E-4"]
        E5["408 Request Timeout at ~88.6 s - E-5"]
    end

    subgraph RouterLaneA["Express router - boundary B-4"]
        Path{"D-5: path matches<br/>a registration?"}
        MHome{"D-6: method on / ?"}
        MEvening{"D-6: method on /good-evening ?"}
        NotFound["Default final handler<br/>404 HTML - E-8"]
        NotMethod["404 for non-GET method - E-7"]
        OptResp["Generated OPTIONS responder<br/>200, Allow GET HEAD, 9 bytes"]
    end

    subgraph HandlerLaneA["Route handlers - project code"]
        H1["S-5: statusCode 200,<br/>Content-Type text/plain,<br/>res.end 14-byte literal"]
        H2["S-6: statusCode 200,<br/>Content-Type text/plain,<br/>res.end 13-byte literal"]
        E14["E-14: handler exception - unreachable"]
    end

    subgraph RespLaneA["Node.js ServerResponse"]
        Head{"D-7: method is HEAD?"}
        Body["Headers plus body<br/>Content-Length 14 or 13"]
        NoBody["Headers only<br/>no Content-Length"]
    end

    In --> Loop
    Loop -->|no| Refused
    Loop -->|yes| Frame
    Frame -->|"malformed request line or method token"| E3
    Frame -->|"header block over the limit"| E4
    Frame -->|"headers never completed"| E5
    Frame -->|yes| Path
    Path -->|no| NotFound
    Path -->|"matches / exactly"| MHome
    Path -->|"matches /good-evening, /good-evening/,<br/>/GOOD-EVENING, query discarded"| MEvening
    MHome -->|"GET or HEAD"| H1
    MHome -->|OPTIONS| OptResp
    MHome -->|"POST, PUT, DELETE, PATCH, CONNECT, TRACE"| NotMethod
    MEvening -->|"GET or HEAD"| H2
    MEvening -->|OPTIONS| OptResp
    MEvening -->|"POST, PUT, DELETE, PATCH, CONNECT, TRACE"| NotMethod
    H1 --> Head
    H2 --> Head
    H1 -.-> E14
    H2 -.-> E14
    Head -->|no: GET| Body
    Head -->|yes: HEAD| NoBody
    Body --> Done
    NoBody --> Done
    OptResp --> Done
    NotMethod --> Done
    NotFound --> Done
    E3 --> Done
    E4 --> Done
    E5 --> Done
```

Reading notes. `D-5` is one diamond in the inventory but appears as two method diamonds here because each registration carries its own method set. The handler runs for `HEAD` as well as `GET` — Express appends `HEAD` to a `GET` registration (`node_modules/router/lib/route.js:91-93`) — so `D-7` sits after the handler and belongs to the response serialiser, which suppresses the body and omits `Content-Length`. `E-4` and `E-5` reach the caller without the router ever running, so no project statement executes on those paths.

**Diagram 4.4.2-B — Process start, bind and readiness announcement, covering `F-004` and `F-005`.**

```mermaid
flowchart TB
    subgraph OperatorLaneB["Operator or CI"]
        Cmd["Start SP-1: node server.js<br/>or npm start"]
        Rearm["R-1 clear the port, R-3 relaunch"]
    end

    subgraph ModuleLaneB["server.js module - project code"]
        Req["S-1: require express"]
        Lit["S-2, S-3: hostname 127.0.0.1, port 3000"]
        AppB["S-4: express creates the application"]
        Reg["S-5, S-6: register both GET routes"]
        Listen["S-7: app.listen 3000, 127.0.0.1<br/>no callback passed"]
        Once["S-8: server.once listening handler<br/>one-shot registration"]
        GateReady{"D-8: readiness gated<br/>on listening?"}
        Log["S-9: console.log readiness line"]
        ReadyOut["EP3: ready - one 41-byte stdout line,<br/>stderr empty"]
    end

    subgraph FrameworkLaneB["Express app.listen wrapper and Node net - B-3, B-4"]
        MkSrv["http.createServer app<br/>no error listener registered"]
        Bind["server.listen 3000, 127.0.0.1"]
        Event{"D-1: bind outcome"}
    end

    subgraph HostLaneB["OS kernel - boundary B-2"]
        Socket["Socket LISTEN on 127.0.0.1:3000"]
        BindErr["error event EADDRINUSE, unhandled"]
    end

    Cmd --> Req --> Lit --> AppB --> Reg --> Listen
    Listen -->|"request the bind"| MkSrv
    Listen -->|"register the listener"| Once
    MkSrv --> Bind --> Event
    Event -->|"listening"| Socket --> Once
    Event -->|"error"| BindErr --> Abort["EP4: exit 1, stdout empty,<br/>stderr diagnostic - E-1"]
    Abort --> Rearm --> Cmd
    Once --> GateReady
    GateReady -->|"yes: gated"| Log --> ReadyOut
    GateReady -.->|"rejected design: app.listen callback,<br/>fires on error too"| FalseLine["False readiness line on a failed bind"]
```

Reading notes. The diagram separates the two things that happen in the same tick at `server.js:20-24`: the bind is requested, and the `listening` listener is registered. `D-8` is the project's one design decision in the startup path — Express 5.3.0 wraps a trailing `app.listen` callback with `once()` and registers it on `error` as well (`node_modules/express/lib/application.js:597-606`), so the rejected design would have printed a false readiness line on a held port. Because no callback is passed, the `error` event has no listener at all, which is why `E-1` reaches `EP4` through Node's unhandled-event path. `S-2` and `S-3` are literals: no environment or argument branch exists, so `PORT` and `HOST` in the environment change nothing (verified).

**Diagram 4.4.2-C — Dependency resolution and the install path, covering `F-006`.**

```mermaid
flowchart TB
    subgraph OperatorLaneC["Operator or CI"]
        I0["Start SP-5: npm install"]
    end

    subgraph NpmLaneC["npm - boundary B-5"]
        Choice{"Which install command?"}
        CiCmd["npm ci"]
        CiFail["EP5: exit 1, EUSAGE<br/>Missing express 5.3.0 from lock file - E-13"]
        InstCmd["npm install --no-package-lock"]
        PlainCmd["npm install"]
        PlainNote["Rewrites the tracked lockfile<br/>violates BR-9"]
    end

    subgraph RegistryLaneC["Public npm registry"]
        Resolve["Resolve express ^5.0.0 to 5.3.0<br/>plus 67 transitive packages"]
    end

    subgraph TreeLaneC["Working tree"]
        Nm["node_modules - 68 packages, untracked"]
        Lock["package-lock.json - unchanged,<br/>root package entry only"]
    end

    I0 --> Choice
    Choice -->|"npm ci"| CiCmd --> CiFail
    Choice -->|"npm install --no-package-lock"| InstCmd
    Choice -->|"plain npm install"| PlainCmd --> PlainNote
    InstCmd --> Resolve --> Nm
    InstCmd --> Lock
    Nm --> Installed["EP5: exit 0, express resolvable,<br/>service startable"]
    CiFail --> Fallback["E-13 recovery: switch to<br/>npm install --no-package-lock"]
    Fallback --> InstCmd
```

Reading notes. This flow runs once per checkout and is the system's only outbound network access. `E-13` is not a startup failure but an install-time one: the delivered `package-lock.json` records only the root package (`package-lock.json:1-13`), so `npm ci` aborts with `EUSAGE` and names `express@5.3.0` plus eleven transitive packages as missing. Both successful outcomes of `npm install` are shown because they differ in consequence: `--no-package-lock` preserves the tracked lockfile (`BR-9`), whereas a plain install rewrites it and changes a file the branch commits.

### 4.4.3 Error Handling Flowcharts

**Diagram 4.4.3-A — Request-time rejection and runtime error paths.**

```mermaid
flowchart TB
    subgraph CallerLaneE["Caller - boundary B-1"]
        A0["Start: request sent"]
        A1["EP2: error reply received"]
    end

    subgraph RuntimeLaneE["Node.js runtime - boundary B-3"]
        Framing{"D-4: framing valid<br/>and complete?"}
        R400["400 Bad Request<br/>Connection: close"]
        R431["431 Request Header Fields Too Large<br/>Connection: close"]
        R408["408 Request Timeout at ~88.6 s<br/>Connection: close"]
        IdleClose["Idle keep-alive closed at ~6.0 s<br/>no response - E-9"]
        Down["Connection refused<br/>service down, or non-loopback - E-10, E-12"]
    end

    subgraph FrameworkLaneE["Express framework - boundary B-4"]
        Route{"D-5 and D-6:<br/>published path and method?"}
        Ok["EP1: 200 reply, no error state"]
        NotFound["404 Not Found<br/>default final handler - E-7, E-8"]
        NotFoundBody["HTML body echoing method and path<br/>CSP default-src none, nosniff"]
    end

    subgraph RecoveryLaneE["Recovery - caller side only"]
        RecA["Caller corrects the request"]
        RecB["Caller reconnects"]
        RecC["Operator starts the service"]
    end

    A0 --> Framing
    A0 -.-> Down
    Framing -->|"malformed request line"| R400
    Framing -->|"header block over the limit"| R431
    Framing -->|"headers incomplete"| R408
    Framing -->|yes| Route
    Route -->|"no: unpublished path or other method"| NotFound --> NotFoundBody
    Route -->|yes| Ok
    R400 --> A1
    R431 --> A1
    R408 --> A1
    NotFoundBody --> A1
    A1 --> RecA
    R408 -.-> RecB
    Down -.-> RecC
    Ok -.->|"after response, socket idles"| IdleClose
```

Reading notes. No project statement appears in this diagram: every node with a status code belongs to the parser or the framework's default final handler. Two recovery arrows are dotted because they leave the system — nothing in the branch retries, re-sends or notifies. `EP1` is included because it is the only state from which the idle-close path of `E-9` is reached. A rejection never degrades the process: after `400`, `431` and `404` replies, both published routes still answered `200` (verified).

**Diagram 4.4.3-B — Startup, install and operator failure paths.**

```mermaid
flowchart TB
    subgraph OperatorLaneF["Operator or CI"]
        S0["Start: launch or command"]
        CmdChoice{"D-9: which command?"}
        Fix["R-1 stop the port holder<br/>R-2 install dependencies"]
    end

    subgraph ModuleLaneF["server.js - project code"]
        LoadReq["S-1: require express"]
        Body["S-2 to S-7: literals, application,<br/>routes, app.listen"]
    end

    subgraph RuntimeLaneF["Node.js and OS kernel"]
        ModErr["error event, module unresolved"]
        BindErr["error event EADDRINUSE, unhandled"]
        Abort["EP4: exit 1, stdout empty,<br/>stderr diagnostic"]
    end

    subgraph CommandLaneF["npm and Node launchers"]
        NodeDot["node . - main names an absent file - E-14 path"]
        NpmTest["npm test - failing stub"]
    end

    S0 --> CmdChoice
    CmdChoice -->|"node server.js or npm start"| LoadReq --> Body
    CmdChoice -->|"node ."| NodeDot --> Abort
    CmdChoice -->|"npm test"| NpmTest --> TestExit["EP5: exit 1, no service started"]
    LoadReq -->|"express not installed - E-2"| ModErr --> Abort
    Body -->|"port 3000 held - E-1"| BindErr --> Abort
    Abort --> Fix --> S0
```

Reading notes. Three launchers lead to three different outcomes: `node server.js` and `npm start` reach the same listener because npm synthesises the implicit start script, `node .` aborts on the manifest's absent `main` (`package.json:5`), and `npm test` exits `1` without starting anything (`package.json:7`). Both fatal paths converge on `EP4` with identical observable shape — exit status `1`, empty stdout, a diagnostic on stderr — which is why the stderr text is the only way to tell `E-1` from `E-2`. Neither state has an in-process recovery: the only edge out of `EP4` is the operator's `R-1` or `R-2`.

### 4.4.4 Integration Sequence Diagrams

**Diagram 4.4.4-A — Install, startup, readiness and request servicing across all actors.**

```mermaid
sequenceDiagram
    autonumber
    actor Op as Operator or CI
    participant Npm as npm
    participant Reg as Public npm registry
    participant OS as OS kernel
    participant Node as Node.js runtime
    participant Exp as Express framework
    participant App as server.js handlers
    participant Har as External harness

    Op->>Npm: CI=true npm install --no-package-lock
    Npm->>Reg: resolve express caret 5.0.0
    Reg-->>Npm: express 5.3.0 plus 67 transitive packages
    Npm-->>Op: exit 0, node_modules populated, lockfile unchanged
    Op->>Node: node server.js
    Node->>App: load module and resolve require express S-1
    App->>App: S-2 to S-6 literals, application, two GET registrations
    App->>Node: S-7 app.listen 3000 on 127.0.0.1
    Node->>OS: bind and listen
    OS-->>Node: listening
    Node-->>App: listening event fires once S-8
    App->>Op: stdout Server running at http://127.0.0.1:3000/ S-9
    Op-->>Har: readiness observed
    Har->>OS: TCP connect to 127.0.0.1:3000
    OS->>Node: connection accepted
    Har->>Node: GET / over HTTP/1.1
    Node->>Exp: request event after framing check
    Exp->>App: dispatch to the registered route S-5
    App-->>Exp: statusCode 200, Content-Type text/plain, end 14-byte literal
    Exp-->>Node: response complete
    Node-->>Har: 200 OK, Content-Length 14, Hello World body
    Har->>Node: GET /good-evening on the same socket
    Node->>Exp: request event
    Exp->>App: dispatch to the registered route S-6
    App-->>Exp: statusCode 200, Content-Type text/plain, end 13-byte literal
    Node-->>Har: 200 OK, Content-Length 13, Good evening body
    Har->>Node: GET /nope over HTTP/1.1
    Node->>Exp: request event
    Exp-->>Node: no route matched, default final handler
    Node-->>Har: 404 Not Found, text/html, 143 bytes
    Har->>Node: POST /good-evening over HTTP/1.1
    Node-->>Har: 404 Not Found, method not registered
    Har->>Node: OPTIONS /good-evening over HTTP/1.1
    Exp-->>Node: generated options responder
    Node-->>Har: 200 OK, Allow GET HEAD, 9 bytes
    Note over Har,Node: idle kept-alive socket destroyed after about 6.0 s with no response
    Op->>Node: terminate the process
    Node->>OS: sockets cut, port 3000 released
```

Reading notes. The sequence separates what the framework does from what the handlers do: the only messages from `App` are the three-statement response idiom, and no message carries request data into a handler. Step-level correspondence with the requirements is `F-006-rq-001` to `F-006-RQ-003` for the install messages, `F-004` and `F-005` for the bind and readiness messages, `F-001` and `F-002` for the two `200` replies, and `F-003` for the `404` and `OPTIONS` exchanges. No message is retried, and no message is logged — the transcript a caller sees is the whole record of the exchange.

**Diagram 4.4.4-B — Install-time resolution between npm, the lockfile, the registry and the tree.**

```mermaid
sequenceDiagram
    autonumber
    actor CI as Operator or CI
    participant Npm as npm
    participant Lock as package-lock.json
    participant Pkg as package.json
    participant Reg as Public npm registry
    participant Tree as node_modules

    CI->>Npm: npm ci
    Npm->>Pkg: read dependencies express caret 5.0.0
    Npm->>Lock: read lockfile version 3
    Lock-->>Npm: root package entry only, no express entry
    Npm-->>CI: exit 1, EUSAGE, Missing express 5.3.0 from lock file
    CI->>Npm: CI=true npm install --no-package-lock
    Npm->>Pkg: read dependencies
    Npm->>Reg: fetch express caret 5.0.0
    Reg-->>Npm: express 5.3.0 and transitive closure
    Npm->>Tree: write 68 packages
    Npm-->>CI: exit 0, tracked lockfile byte-identical
    CI->>Npm: npm test
    Npm-->>CI: exit 1, Error: no test specified
    CI->>Npm: npm start
    Npm-->>CI: synthesised node server.js, readiness line on stdout
```

Reading notes. The first exchange is the failure that constrains every later one: the manifest and the lockfile disagree, so `npm ci` — the reproducible path — cannot run, and the supported path is `npm install --no-package-lock`. The last two exchanges show the verification gap and the launch path in the same view: `npm test` cannot pass, while `npm start` works only through npm's implicit default because the manifest declares no `start` script.

### 4.4.5 State Transition Diagrams

**Diagram 4.4.5-A — Process and listener lifecycle.**

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Configured: S-1 to S-6 complete, express resolved
    Loading --> Aborted: E-2, module not resolved
    Configured --> Binding: S-7 app.listen, S-8 listener registered
    Binding --> Ready: D-1 yes, listening fired
    Binding --> Aborted: D-1 no, EADDRINUSE unhandled
    Ready --> Serving: S-9 readiness line written once
    Serving --> Serving: request served, 200 or 404 or 400 or 408 or 431
    Serving --> Terminated: operator signal, E-11, no drain
    Aborted --> [*]
    Terminated --> [*]
```

Reading notes. `Serving --> Serving` is a self-transition on purpose: no request outcome changes the process state, because the handlers hold no state and the readiness listener has already been consumed. `Aborted` and `Terminated` are terminal; the only way back is a fresh launch, which starts again at `Loading` — there is no supervisor, so no automated transition out of either.

**Diagram 4.4.5-B — Connection and request lifecycle.**

```mermaid
stateDiagram-v2
    [*] --> Accepted
    Accepted --> Reading: request bytes arrive
    Reading --> Dispatched: D-4 yes, frame valid and complete
    Reading --> Rejected: malformed, oversized, or stalled headers
    Rejected --> Closed: 400 or 431 or 408 sent
    Dispatched --> Matched: published route and method
    Dispatched --> NotFound: unpublished path or method
    Dispatched --> OptionsAnswered: OPTIONS on a published path
    Matched --> Responded: literal written, 200 text per route
    NotFound --> Responded: default final handler, 404 HTML
    OptionsAnswered --> Responded: Allow GET HEAD, 9 bytes
    Responded --> Idle: HTTP/1.1 keep-alive
    Responded --> Closed: HTTP/1.0 or Connection close
    Idle --> Reading: next request on the same socket
    Idle --> Closed: idle budget expired, about 6.0 s, no response
    Closed --> [*]
```

Reading notes. This is the only state machine in the system whose transitions a request can drive, and every transition belongs to the runtime or the framework. Two edges carry the properties a caller can rely on: `Responded --> Idle --> Reading` is the observed reuse of one socket for consecutive requests, and `Idle --> Closed` is the runtime's silent teardown after roughly 6.0 s. A connection that carried an unread request body still transitions cleanly through `Matched --> Responded --> Idle --> Reading`, because the parser frames the body even though no handler reads it (verified).


## 4.5 References

| Reference | What it established |
|---|---|
| `server.js` | The whole runtime: S-1 to S-9, the two literal routes, the fixed coordinates, `app.listen` without a callback, the `listening`-gated readiness line, and the absence of any conditional, middleware, error handler, timer or state |
| `package.json` | `express ^5.0.0` as the only dependency; the failing `test` script; the absent `main` (`index.js`); the absence of a `start` script; the MIT licence |
| `package-lock.json` | `lockfileVersion` 3 with a root entry only, which makes `npm ci` fail with `EUSAGE` (`E-13`) and fixes the supported install path |
| `README.md` | The project's purpose as a test project for a backprop integration and the instruction not to modify it |
| `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` | The four remaining decisions (§3), the two recorded divergences — the readiness shape and the `HEAD`/`OPTIONS`/case matching envelope (§4) — the run sequence (§5), and the verification gap |
| `blitzy/documentation/` | The delivered documentation folder, holding the Project Guide, the Value Report and the predecessor specification |
| `blitzy/documentation/Technical Specifications.md` | The specification written for the pre-Express state at `9a12e26`; it describes a built-in `http` handler and a single catch-all reply, so it was used as historical context only and not as evidence for any flow in this section |
| `node_modules/express/lib/application.js` | Lines 154 (default `finalhandler`) and 597-606 (`app.listen` wrapping a trailing callback with `once()` and registering it on `error`) — the basis of `D-8` and of `E-1` surfacing unhandled |
| `node_modules/router/lib/route.js` | Lines 91-93: `HEAD` appended automatically to a `GET` registration, the basis of `D-7` |
| `node_modules/router/index.js` | Lines 178-180 and 278-280: the generated `OPTIONS` responder and its method collection, the basis of `P-5` and the `OPTIONS` branch of `D-6` |
| `node_modules/` (not tracked in the branch) | The installed dependency tree produced by `CI=true npm install --no-package-lock`: `express@5.3.0` and 67 transitive packages, 68 in total |

Framework references resolve into `node_modules/`, which the branch does not track. They were read from the `express@5.3.0` tree installed during verification, and each is cited only for behaviour that the running server reproduced.

**Cross-referenced specification sections.** §1.2.3.3 (no KPI recorded), §2.2 (`F-001` to `F-006` and their acceptance criteria), §2.3.3 (the duplicated response idiom), §2.4.7 (constraints `C-004`, `C-005`, `C-006`, `C-007`, `C-010`), §2.4.8 (open delivery decisions), §7.1 (no user interface required).

**Note on Diagram 4.4.3-B.** The node for the `node .` launcher carries the text "E-14 path" in that diagram. The failure it depicts is the manifest's absent `main` (`package.json:5`), which §4.1.1 does not assign an error identifier to; it is not the handler-exception state `E-14`, which Diagram 4.4.2-A marks as unreachable.

**Verification basis.** Every "verified" annotation in §4.1 to §4.4 records a check run against the delivered branch during this review: Node.js `v22.23.5`, npm `11.21.3`, `express@5.3.0` installed with `CI=true npm install --no-package-lock` so the tracked lockfile stayed byte-identical. No web source was consulted for this section; every statement rests on the files above or on that execution.


# 5. System Architecture

## 5.1 High-Level Architecture

Section 5 documents the architecture as built on branch `abk-8313-qa` at commit `efe3107`: one module, `server.js` (24 lines), on an Express 5.3.0 runtime with a single declared dependency. Every architectural statement below rests on that module, on `package.json:1-14`, `package-lock.json:1-13`, `README.md:1-2`, on the installed Express 5.3.0 tree produced by the documented install path, and on execution of the module under Node.js `v22.23.5`. Component identifiers `CMP-1` to `CMP-7`, architecture decisions `AD-1` to `AD-7`, boundaries `B-1` to `B-5` and error states `E-1` to `E-14` are consistent with Sections 2.4, 4.1 and 4.4.

### 5.1.1 System Overview

#### 5.1.1.1 Architecture Style and Rationale

The system is a **single-process, single-module, stateless HTTP request-response service** with a three-role flat structure: a composition root (the module body of `server.js`), a framework dispatch layer (the Express application and its router), and two route handlers that write constant replies. Transport, HTTP parsing, socket lifecycle and timers belong to Node.js; matching, header injection and the unmatched-request reply belong to Express. The project itself contributes nine statements of routing configuration and response writing (`server.js:3-24`).

| Architectural attribute | As built | Evidence |
|---|---|---|
| Deployment unit | One Node.js process, one OS socket, one port | `server.js:20`; a second instance exits `1` with `EADDRINUSE` (verified) |
| Tiering | Flat: request enters at the router and reaches a handler in one in-process call | `server.js:8-18`; no `app.use` layer, no service or domain layer |
| Composition | One composition root constructs the application, registers both routes and starts the listener | `server.js:3-20` |
| Statefulness | Stateless — no application state crosses a request boundary | Neither handler reads `req`; 60+ requests left stdout at one line (verified, §4.3.1) |
| Concurrency model | Single-threaded event loop; handlers are synchronous with no `await`, I/O or callback | `server.js:1-24` contains no asynchronous construct |
| Configuration | Two compiled-in literals; no environment read, file read or argument parse in project code | `server.js:3-4`; `PORT=4000 HOST=0.0.0.0` had no effect (verified) |
| Persistence | None — both replies are string literals | `server.js:11`, `server.js:17` |

The rationale for this shape is the contract, not a scaling target. The system publishes exactly two constant replies on one fixed address, so the only architectural work is dispatch (`F-001`, `F-002`), rejection of everything else (`F-003`), the bind (`F-004`), the readiness signal (`F-005`) and the dependency that supplies dispatch (`F-006`). `README.md:2` fixes the role — "test project for backprop integration. Do not touch!" — and that change-control boundary (`C-001`) makes any added tier, store or service a departure from the fixture's purpose rather than an improvement to it. The one architectural cost accepted in exchange is that framework defaults determine the rejection envelope: rather than branching on `req.url` inside a raw `http.createServer` callback, the module registers two routes and inherits Express's matching rules, `HEAD`/`OPTIONS` synthesis and default `404` (`C-009`).

#### 5.1.1.2 Architectural Principles and Patterns

| Principle | Realization in the code | Consequence | Evidence |
|---|---|---|---|
| Fixed coordinates are the contract | `hostname` and `port` are module literals reused in the readiness line | Announced and bound addresses cannot diverge; no environment override exists | `server.js:3-4, 23`, `C-002` |
| One process, one listener | A single `app.listen` call and no cluster, worker or second bind | A second instance on the host fails loudly instead of sharing load | `server.js:20`, `C-006`, `E-1` |
| Replies are literals, never derived from the request | Neither handler references `req`; each writes `statusCode`, `Content-Type` and `res.end` | No injection surface and no request-shaped state | `server.js:9-11, 15-17` |
| Readiness follows the bind | The line is attached to `server.once('listening', …)`, not to an `app.listen` callback | A failed bind prints nothing and exits `1`; a false readiness line is impossible | `server.js:22-24`, `C-008`, `D-8` |
| Unpublished means unpublished | No fallback route, no `app.use` terminator, no catch-all registration | Unmatched paths and non-`GET` methods reach the framework's default `404` | `server.js:8-18`, `F-003` |
| No runtime egress | `server.js:1` is the only import; no HTTP client, SDK or datastore client exists | Third-party availability cannot affect a request | `server.js:1-24`, §3.4 |
| One declared dependency, lockfile untouched | `express ^5.0.0` in the manifest; install path documented as `npm install --no-package-lock` | A fresh checkout is runnable without rewriting a tracked file | `package.json:11-13`, `C-003`, `BR-9` |
| No automated guard | `npm test` prints `Error: no test specified` and exits `1` | Correctness is asserted by the external harness only | `package.json:7`, `C-004`, `C-007` |

The patterns the code actually instantiates are: **front controller** (the Node `http.Server` and Express router are the single entry for every request), **table-driven dispatch** (two route registrations instead of conditional branching — `server.js` contains no `if`, `try` or loop), **composition root** (one module wires literals, application, routes and listener), **stateless request-response**, and **fail-fast startup** (no alternate port, no retry, no supervisor). Patterns the code does not instantiate, and must not be described as instantiating, are middleware pipeline, dependency-injection container, layered domain design, repository or data-access layer, message-driven integration, and cache-aside.

#### 5.1.1.3 System Boundaries

Boundaries `B-1` to `B-5` are the ones drawn in Section 4.4; the table states what each boundary owns architecturally.

| Boundary | Architectural scope | What sits inside | How a call crosses it |
|---|---|---|---|
| `B-1` | Operator, CI and the external integration harness | Launch commands, stdout capture, assertions against the two replies | Process invocation, stdout, HTTP over loopback |
| `B-2` | Host and OS kernel | Loopback interface, port ownership, socket accept and refusal | Kernel refuses non-loopback sources (verified: `E-10`) and refuses a second bind (`E-1`) |
| `B-3` | Node.js process and runtime | Event loop, HTTP/1.1 parser, timers, `IncomingMessage`/`ServerResponse`, the `http.Server` from `app.listen` | `request` and `listening` events; process exit status |
| `B-4` | Express framework | Application object, router, `HEAD`/`OPTIONS` synthesis, `X-Powered-By`, default final handler | In-process function call from the application to the router and the handler |
| `B-5` | Build and install | `package.json`, `package-lock.json`, npm, the public registry, `node_modules/` | npm resolution at install time only |

`B-3` and `B-4` are the two that carry all runtime behaviour, and their division is the system's key structural fact: the process boundary is where failure becomes fatal (`E-1`, `E-2` abort the process) while the framework boundary is where failure becomes an HTTP reply (`400`, `408`, `431`, `404` leave the process healthy).

#### 5.1.1.4 Major Interfaces

| Interface | Direction | Contract as implemented | Owner |
|---|---|---|---|
| `GET /` on `127.0.0.1:3000` | Inbound | `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n` | `server.js:8-12` |
| `GET /good-evening` on `127.0.0.1:3000` | Inbound | `200`, `Content-Type: text/plain`, `Content-Length: 13`, body `Good evening\n` | `server.js:14-18` |
| `HEAD` and `OPTIONS` on either published path | Inbound | `200`; `OPTIONS` carries `Allow: GET, HEAD` and a 9-byte body | Express router (`router@2.3.0`) |
| Any unpublished path or non-`GET` method | Inbound | `404`, `text/html; charset=utf-8`, 143-byte page for `GET /nope`, plus `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` | `finalhandler@2.1.1` |
| Process stdout | Outbound | Exactly one 41-byte line `Server running at http://127.0.0.1:3000/` per process lifetime | `server.js:22-24` |
| Process stderr and exit status | Outbound | Exit `1` with Node.js's unhandled-`error` report when the bind fails or `express` is unresolvable | `E-1`, `E-2` |
| Manifest to npm | Outbound, install time | `express ^5.0.0` resolved to `5.3.0` across 68 installed packages | `package.json:11-13` |
| The "backprop integration" named in the README | Inbound, external | Not specified in the checkout; the branch supplies the target side only | `README.md:2`, `A-002` |

No interface is authenticated, versioned by URL, or documented by a schema. The two published contracts are constant, so a caller needs no header, parameter or body to obtain either reply; the request model of the system is empty.

#### 5.1.1.5 System Context Diagram

```mermaid
flowchart TB
    Harness["Integration harness on the same host"]
    Operator["Operator or CI"]

    subgraph Kernel["Host and OS kernel - boundary B-2"]
        subgraph Process["Node.js process - boundary B-3"]
            Entry["Composition root<br/>server.js:1-24"]
            Listener["CMP-1 HTTP listener<br/>node:http server on 127.0.0.1:3000"]
            Ready["CMP-5 Readiness notifier"]
            subgraph Framework["Express framework - boundary B-4"]
                Router["CMP-2 Application and router<br/>express 5.3.0, router 2.3.0"]
                Handlers["CMP-3 Route handlers<br/>server.js:8-18"]
                Reject["CMP-4 Default rejection handler<br/>finalhandler 2.1.1"]
            end
        end
        Manifest["CMP-6 Package bootstrap surface<br/>package.json, package-lock.json"]
    end

    subgraph Install["Install boundary B-5"]
        Npm["npm install --no-package-lock"]
        Registry["Public npm registry"]
    end

    Operator -->|"launch: node server.js"| Entry
    Harness -->|"HTTP/1.1 over loopback"| Listener
    Entry -->|"express() and two app.get registrations"| Router
    Entry -->|"app.listen and server.once listening"| Listener
    Listener -->|"request event"| Router
    Router -->|"matched route and method"| Handlers
    Router -->|"no match"| Reject
    Handlers -->|"200 text/plain, 14 or 13 bytes"| Listener
    Reject -->|"404 text/html"| Listener
    Listener -->|"listening event"| Ready
    Ready -->|"41-byte line on stdout"| Operator
    Registry -->|"express 5.3.0 plus 67 packages"| Npm
    Npm -->|"populates node_modules"| Manifest
```

The diagram makes three architectural facts visible: the harness reaches the process only across the loopback interface of `B-2`; no node inside the process opens an outbound connection; and `CMP-6` influences the process only at install time, by making `require('express')` resolvable. The dashes of `B-1` are the only channel by which a caller learns the contract, because the process writes no log, metric or trace.

### 5.1.2 Core Components

#### 5.1.2.1 Core Components Table

| Component | Primary Responsibility | Key Dependencies | Integration Points |
|---|---|---|---|
| `CMP-1` HTTP listener | Accept TCP connections on `127.0.0.1:3000`, parse HTTP/1.1, emit `request`, own the bind outcome and the socket lifecycle | `node:http` and `node:net` reached through `app.listen`; `CMP-2` as the request handler; the two coordinate literals | Inbound from loopback callers; `request` event to `CMP-2`; `listening` event to `CMP-5`; unhandled `error` to stderr and exit `1` |
| `CMP-2` Express application and router | Front controller: match method and path against the two registrations, synthesise `HEAD` and `OPTIONS`, inject `X-Powered-By`, forward unmatched requests | `express@5.3.0`, `router@2.3.0`, `finalhandler@2.1.1`, `once@1.4.0` | Receives `request` from `CMP-1`; dispatches to `CMP-3` on a match and to `CMP-4` otherwise; holds the route table written at load time |
| `CMP-3` Route handlers | Write `200`, `Content-Type: text/plain` and a literal body for `/` and `/good-evening`, ignoring the request entirely | The `ServerResponse` object only; no library, no I/O, no state | Invoked synchronously by `CMP-2`; terminates the response of `CMP-1` |
| `CMP-4` Default rejection handler | Produce the `404` reply for every unmatched path and method, with framework security headers | `finalhandler@2.1.1`, `encodeurl` | Invoked by `CMP-2` when no layer matches; writes into the response of `CMP-1` |
| `CMP-5` Readiness notifier | Emit the single readiness line once the port is genuinely bound | Node `EventEmitter` on the server, `console`, the coordinate literals | Consumes the `listening` event of `CMP-1`; writes to stdout consumed by the operator or CI |
| `CMP-6` Package bootstrap surface | Declare `express ^5.0.0`, record package identity, provide the install path that resolves the dependency | `npm`, the public npm registry, `package-lock.json` | Install-time only: produces `node_modules/` for `CMP-2`; consumed by any pipeline that gates on a clean tree |
| `CMP-7` Delivery documentation artifact | Record delivery status, open decisions and divergences for human review; execute nothing | None | Human review only; its run instructions describe, but do not participate in, `CMP-1` to `CMP-6` |

#### 5.1.2.2 Critical Considerations by Component

| Component | Critical consideration | Consequence if it changes | Evidence |
|---|---|---|---|
| `CMP-1` | Coordinates are literals and the bind is loopback | Editing `server.js:3-4` is the only way to relocate or widen the service; environment variables do nothing | `server.js:3-4`, `C-002`, verified |
| `CMP-2` | Routing settings are Express defaults (`case sensitive routing` and `strict routing` both disabled) | `HEAD`, `OPTIONS`, `/good-evening/` and `/GOOD-EVENING` are served `200`; tightening them changes both published routes | `node_modules/express/lib/application.js:74-76`, `C-009`, `E-7`, `E-8` |
| `CMP-3` | The response idiom is duplicated, not shared, between the two handlers | An edit to one reply does not propagate to the other; each reply is independently assertable | `server.js:9-11, 15-17`, §2.3.3 |
| `CMP-3` | Neither handler is guarded in the repository | A wrong status, media type or body fails nothing locally and is detected only by the harness | `package.json:7`, `C-004`, `C-007` |
| `CMP-4` | Rejection is emergent, produced by framework default with no project code | Any new registration silently shrinks the rejected set; a catch-all route would destroy `F-003` | `server.js:8-18`, `F-003-RQ-001` |
| `CMP-4` | The error page reflects the request method and path inside `<pre>` | Safety rests on Express's escaping, not on project code; `CSP` and `nosniff` arrive with the same reply | verified `Cannot GET /nope`, `E-8` |
| `CMP-5` | The listener is one-shot and bound to `listening`, not to an `app.listen` callback | Reverting to the callback form would print readiness on a failed bind, because Express registers that callback on `error` too | `server.js:22-24`, `node_modules/express/lib/application.js:597-606`, `C-008`, `D-8` |
| `CMP-6` | Manifest and lockfile disagree: the lockfile records no `express` entry | `npm ci` fails with `EUSAGE` and the unpinned caret range resolves the newest 5.x on every install | `package-lock.json:1-13`, `E-13`, `F-006-RQ-003` |
| `CMP-6` | `main` names an absent `index.js` and no `start` script exists | `node .` cannot start the service; `npm start` works only through npm's implicit default | `package.json:5, 6-8`, `C-005` |
| `CMP-7` | The documents describe a pre-Express revision in places | They are delivery records, not design authority; `server.js:1-24` and `package.json:11-13` govern | `blitzy/documentation/`, §1.2.1.1 |

#### 5.1.2.3 Components Not Present

Naming what is absent is architecturally load-bearing here, because the system's guarantees come from those absences.

| Candidate component | Present | Architectural consequence |
|---|---|---|
| Project middleware chain (`app.use`) | No | The router is the only dispatch layer; there is nothing to order, configure or fail inside a chain |
| Configuration service or environment loader | No | Coordinates cannot drift between environments; the same two literals apply on every host |
| Data store, cache, session store | No | No persistence contract, no migration step, no cache-invalidation design |
| Connection pool or outbound client | No | No egress, no credential to rotate, no third-party availability dependency |
| Authentication, authorization, TLS termination | No | Loopback bind is the sole access control; traffic is cleartext HTTP on loopback |
| Logger, metrics exporter, tracer, health endpoint | No | Operability is one startup line and the exit status; a running-but-wrong process is indistinguishable from a healthy one by any in-repository signal |
| Process supervisor, reverse proxy, container definition | No | Availability is manual restart; horizontal scaling has no mechanism (`C-006`) |
| Test suite, linter, type checker | No | No in-repository regression guard (`C-004`, `C-007`) |

### 5.1.3 Data Flow Description

#### 5.1.3.1 Primary Request Data Flow

Every request follows the same eight-stage path, and no stage retains anything for the next request. Stages `S-1` to `S-9` and decisions `D-1` to `D-10` are those of Section 4.1; the flow below is the architectural view of them.

1. **Kernel accept (`B-2`).** The caller opens a TCP connection to `127.0.0.1:3000`. A source outside loopback is refused before the process is involved (`E-10`); a connection while the service is down is refused at the caller (`E-12`).
2. **Framing (`CMP-1`, `B-3`).** Node's HTTP parser consumes the request line and header block. Malformed input yields `400` (`E-3`, `E-6`), an oversized header block `431` (`E-4`) and a stalled one `408` after about 88.6 s (`E-5`) — all three before any project statement executes.
3. **Dispatch to the application (`CMP-1` → `CMP-2`).** The `http.Server` created inside `app.listen` (`node_modules/express/lib/application.js:597-601`) invokes the application function, which calls `app.handle` (`node_modules/express/lib/application.js:152-161`), sets `X-Powered-By: Express`, and enters the router.
4. **Matching (`CMP-2`).** The router compares the method, then the path, case-insensitively and with trailing-slash tolerance, discarding the query string (`D-5`, `D-6`). `GET` and the automatic `HEAD` reach a matching handler; `OPTIONS` is collected for the generated responder (`P-5`); anything else falls through.
5. **Reply construction (`CMP-3`).** The matched handler performs three synchronous writes — `res.statusCode = 200`, `res.setHeader('Content-Type', 'text/plain')`, `res.end(<literal>)`. `req` is never read, so the query string, headers and any request body have no influence on the reply.
6. **Rejection (`CMP-4`).** With no match, `CMP-2` passes the request to the application's default final handler (`node_modules/express/lib/application.js:154`), which builds the `404` page from the method and encoded path (`node_modules/finalhandler/index.js:107`) and adds `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` (`:267-268`).
7. **Serialisation (`CMP-1`).** Node writes the status line and headers, computes `Content-Length` for a `GET` body, adds `Date`, `Connection: keep-alive` and `Keep-Alive: timeout=5`, and suppresses the body for `HEAD` (`D-7`).
8. **Connection reuse or close (`CMP-1`).** An HTTP/1.1 connection returns to idle and accepts the next request on the same socket; an idle socket is destroyed after about 6.0 s (`E-9`), and HTTP/1.0 or `Connection: close` ends it.

No stage of that path touches this system's own storage, because there is none; the only state read during the path is the route table built once at load time (`server.js:8-18`), which is never mutated afterwards.

#### 5.1.3.2 Integration Patterns and Protocols

| Flow | Pattern | Protocol and format | Synchrony | Evidence |
|---|---|---|---|---|
| Caller to listener | Synchronous request-response over a persistent HTTP/1.1 connection | HTTP/1.1 and HTTP/1.0 over TCP on `127.0.0.1:3000`; plain text bodies, HTML for `404` | Blocking per request, concurrent per connection | verified `Connection: keep-alive`, three requests on one socket |
| Listener to application | In-process function invocation | Node `request` event carrying `IncomingMessage` and `ServerResponse` | Synchronous | `server.js:6`, `node_modules/express/lib/application.js:152-161` |
| Application to handler | In-process call with no chain traversal | Two registered layers (`/`, `/good-evening`) | Synchronous | `server.js:8-18` |
| Process to operator | One-shot event notification | 41-byte plain-text line on stdout | Fire-and-forget | `server.js:22-24`, verified |
| Startup failure reporting | Fatal abort | stderr diagnostic plus exit status `1` | Terminal | `E-1`, `E-2`, verified |
| Build to registry | Package resolution at install time | HTTPS to npm's default registry (`A-004`) | Batch, once per checkout | `package.json:11-13`, verified 68 packages |
| Process to any external service | **Absent** | — | — | `server.js:1-24`; §3.4 |

There is no asynchronous pattern anywhere in the architecture: no queue, topic, webhook, scheduler, retry or callback registered by project code. The only registered listener in the module is `server.once('listening', …)` (`server.js:22`).

#### 5.1.3.3 Data Transformation Points

| Transformation | Input | Output | Performer |
|---|---|---|---|
| Bytes to message | Raw TCP octets | `IncomingMessage` with method, URL and headers; body left framed but unread | Node.js HTTP parser (`CMP-1`) |
| Message to routing key | Request method and URL, query discarded, path matched case-insensitively | Match against the two registered paths, or no match | Express router (`CMP-2`) |
| Handler literals to response entity | Three statements: status `200`, `Content-Type: text/plain`, one string literal | Response entity with computed `Content-Length` of 14 or 13 bytes | `CMP-3` with `ServerResponse` |
| Rejection to error entity | Unmatched method and path | 143-byte HTML page for `GET /nope`, with `CSP` and `nosniff` headers | `finalhandler@2.1.1` (`CMP-4`) |
| Bind outcome to announcement | `listening` event plus the two literals | `Server running at http://127.0.0.1:3000/` | `CMP-5` |
| Manifest to installed tree | `express ^5.0.0` | 68 packages in `node_modules/`, lockfile byte-identical | npm (`CMP-6`) |

There is no serializer, mapper, schema validator, template renderer or encoder in project code: each transformation is either performed by the runtime and framework, or is the direct emission of a string literal.

#### 5.1.3.4 Data Stores and Caches

| Category | Present | Architectural consequence |
|---|---|---|
| Primary, secondary or embedded database | No | No connection management, no schema, no migration, no backup obligation |
| In-process or external cache | No | No invalidation design; replies are constants that need no memoisation |
| Session or cookie store | No | No identity across requests; no cookie middleware is mounted |
| File, object or blob storage | No | The process writes no file; the only artefact of a run is stdout |
| Message broker, queue or stream | No | No producer, consumer, ordering or dead-letter concern |
| HTTP caching headers | No | Verified responses carry no `ETag`, `Cache-Control` or `Last-Modified`; the transitively installed `etag` and `fresh` packages are never exercised |

The complete durable state of the system is the tracked source tree plus `node_modules/` produced at install time. The complete runtime state is four things in one process — the route table, the `http.Server` handle, the one-shot readiness listener and the per-connection socket objects (§4.3.1) — of which only the first two outlive a request and none outlives the process.

#### 5.1.3.5 Startup and Install Data Flows

The startup flow is the only flow that produces state, and it runs once per process. Module load resolves `express` (`S-1`), assigns the two literals (`S-2`, `S-3`), builds the application (`S-4`), registers both routes (`S-5`, `S-6`) and requests the bind (`S-7`). The kernel answers either `listening`, which fires `CMP-5` and writes the readiness line (`S-9`), or `error`, which no listener consumes and which therefore aborts the process with exit `1` and empty stdout (`E-1`). The direction of the dependency is one-way: the readiness line cannot appear before the port is bound, and no request can be served before the line is written without the caller's own retry (`A-003`).

The install flow runs once per checkout and is the system's only outbound network access. `npm install --no-package-lock` reads `express ^5.0.0` from the manifest, resolves `5.3.0` plus 67 transitive packages, writes `node_modules/` and leaves `package-lock.json` byte-identical (`BR-9`). `npm ci` cannot be used, because the tracked lockfile records only the root package (`E-13`). Nothing at runtime consults the registry, so a resolvable `node_modules/` is the whole of the build dependency.

### 5.1.4 External Integration Points

| System Name | Integration Type | Data Exchange Pattern | Protocol/Format |
|---|---|---|---|
| Integration harness ("backprop" integration, `README.md:2`) | Inbound, same-host runtime | Request-response per published path; response is a constant entity with no request-derived content | HTTP/1.1 and HTTP/1.0 over TCP on `127.0.0.1:3000`; `text/plain` for the two replies, `text/html` for `404` |
| Operator terminal or CI runner | Outbound from the process, inbound to it as a launcher | One readiness line on stdout; fatal diagnostic and exit status on failure; launch command triggers startup | Plain-text stdout and stderr; POSIX process exit status; `node server.js` or `npm start` |
| Public npm registry | Outbound, install time only | One resolution of a single declared dependency range, producing a 68-package tree | HTTPS to npm's default registry, `package.json` and `package-lock.json` metadata |
| OS kernel and host network stack | Local, always | Socket bind, accept, refusal; port ownership enforcement | TCP/IP on the loopback interface only |
| Any external API, queue, identity provider or cloud service | **Not present** | — | — |

| Integration Point | SLA Requirements |
|---|---|
| Both published paths | None recorded in the repository — no latency, throughput, availability or error-rate target exists (`C-010`); the only binding requirement is the literal reply contract of `F-001-RQ-001` and `F-002-RQ-001` |
| Rejection of unpublished paths and methods | None recorded; the behaviour asserted is a `404` status, with the wider envelope (`HEAD`, `OPTIONS`, case and trailing-slash variants returning `200`) an open reviewer decision (`F-003-RQ-003`, `C-009`) |
| Readiness line | None recorded in time terms; the contract is one line per process, emitted only after a successful bind, so a consumer may time its first request from the line (`F-005-RQ-001`, `A-003`) |
| npm registry at install time | None recorded; a build without registry access cannot produce `node_modules/` and cannot start the service (`E-2`) |
| Remote reachability | None obtainable: the bind is loopback and cannot be widened by configuration, so no remote consumer can be given a service level without a proxy, a port forward or a code change (`A-001`, `C-002`) |

No SLA, KPI or performance target exists anywhere in the checkout; Section 1.2.3.3 records that absence, and the timing figures that do appear in this document are framework and OS defaults observed during verification, not commitments.


## 5.2 Component Details

Section 5.1 named seven components. This sub-section details each of them, then draws the three diagram families the architecture requires: component interaction, state transition, and the sequence of the two key flows. Framework citations point into the installed `express@5.3.0` tree, which `node_modules/` holds only after the documented install path runs.

### 5.2.1 Component Inventory and Logical Decomposition

| Component | Kind | Source | Features served |
|---|---|---|---|
| `CMP-1` HTTP listener | Runtime — Node.js `http.Server` | `server.js:20` with `server.js:3-4` | `F-004`, and the transport for `F-001` to `F-003` |
| `CMP-2` Express application and router | Runtime — framework object graph | `server.js:6` plus the two registrations `server.js:8, 14` | `F-001`, `F-002`, and the routing behind `F-003` |
| `CMP-3` Route handlers | Runtime — project code | `server.js:8-12`, `server.js:14-18` | `F-001`, `F-002` |
| `CMP-4` Default rejection handler | Runtime — framework default | Absence of a fallback at `server.js:8-18`; `finalhandler@2.1.1` | `F-003` |
| `CMP-5` Readiness notifier | Runtime — one-shot event listener | `server.js:22-24` | `F-005` |
| `CMP-6` Package bootstrap surface | Build — manifest and lockfile | `package.json:1-14`, `package-lock.json:1-13` | `F-006` |
| `CMP-7` Delivery documentation artifact | Non-executing record | `README.md`, `blitzy/documentation/` | None directly; it constrains `C-001` and records open decisions |

The decomposition is exhaustive: `server.js` is 24 lines and every one of them belongs to `CMP-1`, `CMP-2`, `CMP-3` or `CMP-5`. The remaining components are the framework code the two `app.get` registrations cause to execute, plus the packaging and documentation surfaces. Three packages arrive with the install but are never exercised on either published path — `serve-static@2.2.1`, `body-parser@2.4.0` and `qs@6.17.2` — because no `app.use`, no static root and no query parsing of project data exist; `etag@1.8.1` and `fresh@2.0.0` are likewise idle since both handlers terminate the response with `res.end`.

### 5.2.2 CMP-1 — HTTP Listener

`CMP-1` is the object `server.js:20` assigns to `const server`: a Node.js `http.Server` bound to `127.0.0.1:3000`. It is the only component that touches an operating-system resource, and it is the boundary at which a startup failure becomes fatal.

| Aspect | Detail |
|---|---|
| Purpose and responsibilities | Own the single listening socket on `127.0.0.1:3000`; accept connections; hand each parsed request to `CMP-2`; serialise every response, including the `Content-Length` computation and `HEAD` body suppression; emit `listening` on a successful bind and `error` on a failed one; destroy idle connections after the runtime's idle budget |
| Technologies and frameworks | Node.js `http.Server` over `node:net`, created inside Express's `app.listen` as `http.createServer(this)` (`node_modules/express/lib/application.js:597-601`); Node.js's built-in HTTP/1.1 parser and timer defaults. Verified on Node.js `v22.23.5` |
| Key interfaces and APIs | `app.listen(port, hostname)` returns the server; its `request` event carries `IncomingMessage` and `ServerResponse` into the application; `server.once('listening', …)` (`server.js:22`) and the `error` event, which has no listener and is therefore fatal; observable timing defaults: `Keep-Alive: timeout=5`, idle sockets destroyed at about 6.0 s, `408` at about 88.6 s, listen backlog 511 |
| Data persistence requirements | None. The component holds no file, buffer or credential; its only durable effect is a bound port for the lifetime of the process |
| Scaling considerations | One process owns the port outright: a second instance on the same host fails with `EADDRINUSE` (`E-1`) because port `3000` is a literal, and the loopback bind makes remote callers impossible without a proxy or code change. No cluster mode, worker thread, `SO_REUSEPORT` or supervisor exists, so capacity scales vertically on one host only (`C-006`) |

### 5.2.3 CMP-2 — Express Application and Router

`CMP-2` is the application object created at `server.js:6`. It is the system's front controller: every request crosses it, and it is the component that converts the framework's routing rules into the observable envelope the two published paths exhibit.

| Aspect | Detail |
|---|---|
| Purpose and responsibilities | Hold the two route registrations and the application settings; match method and path for each request; synthesise `HEAD` from every `GET` registration and generate the `OPTIONS` responder with `Allow: GET, HEAD`; set `X-Powered-By: Express` when enabled; forward any request that matches no layer to `CMP-4`; wrap `http.createServer` in `app.listen` |
| Technologies and frameworks | `express@5.3.0` (`createApplication` at `node_modules/express/lib/express.js:36`, `app.handle` at `application.js:152-161`, method registration at `application.js:471-482`, `app.listen` at `application.js:597-606`), `router@2.3.0` for matching, `once@1.4.0` for callback wrapping, `finalhandler@2.1.1` as the default completion target |
| Key interfaces and APIs | `express()` takes no options in this branch; `app.get(path, handler)` registers a route; `app.listen(port, hostname)` returns the server; `app.handle(req, res, next)` is the internal entry the server calls. Framework surface used: three members. Framework surface absent: `app.use`, `app.set`, `app.param`, any template engine, static-file or body-parsing middleware, cookie or session handling, CORS, rate limiting and error-handling middleware |
| Data persistence requirements | None. The application's state is its settings object and its two-layer router, both built at load time and never mutated afterwards. Settings in effect, from `defaultConfiguration` (`application.js:90-130`): `x-powered-by` enabled, `etag` weak, `env` from `process.env.NODE_ENV` defaulting to `development`, `query parser` simple, `subdomain offset` 2, `trust proxy` false |
| Scaling considerations | One application object per process, and matching costs two layer comparisons — the router traverses no middleware stack, because none is mounted. Throughput is bounded by `CMP-1`'s single socket, not by dispatch. `case sensitive routing` and `strict routing` are both disabled (`application.js:74-76`), so matching is case-insensitive with trailing-slash tolerance, which is what widens the accepted set beyond the two literal paths (`C-009`) |

Two details of this component carry architectural weight. Express reads `process.env.NODE_ENV` at `application.js:91` — the sole environment read in the running system, and it comes from the framework, not from project code — and the value flows into the `env` setting that `CMP-4` and Express's own error logger consult. And the prototype swap performed inside `app.handle` (`application.js:163-172`) means the `res` object the handlers receive is a framework response prototype, even though neither handler calls a single Express helper on it.

### 5.2.4 CMP-3 — Route Handlers

`CMP-3` is the only project-authored runtime logic in the system: two anonymous functions, each three synchronous statements, registered one per published path.

| Aspect | Detail |
|---|---|
| Purpose and responsibilities | Terminate the response for their own path with a fixed status, a fixed media type and a fixed body; ignore the request entirely; call no `next()`, because the response is complete when the handler returns |
| Technologies and frameworks | Raw Node.js `ServerResponse` API — `res.statusCode`, `res.setHeader`, `res.end` — rather than Express's `res.send`, `res.type` or `res.status` helpers, which is why Express computes `Content-Length` from the literal but adds no `ETag` |
| Key interfaces and APIs | `(req, res) => void` for `GET /` (`server.js:8-12`) and `GET /good-evening` (`server.js:14-18`). Reply contract: `200`, `Content-Type: text/plain`, `Content-Length` 14 with body `Hello, World!\n`, and `Content-Length` 13 with body `Good evening\n`. The request model is empty: no parameter, header, cookie, query value or body is read |
| Data persistence requirements | None. Both bodies are string literals in the module (`server.js:11`, `server.js:17`); nothing is read from or written to any store |
| Scaling considerations | Constant work per request with no I/O, no `await` and no allocation beyond the literal, so the response closes in the same tick. The handlers hold no shared state, which is why concurrency needs no locking and why 50 concurrent requests all returned `200` with stdout still at one line (verified, §4.1.2). The duplicated three-statement idiom is not factored into a helper, so an edit to one reply never touches the other |

### 5.2.5 CMP-4 — Default Rejection Handler

`CMP-4` consists entirely of framework code. No project statement produces the `404`; the reply exists because two specific registrations replaced the predecessor's catch-all handler and nothing else was registered.

| Aspect | Detail |
|---|---|
| Purpose and responsibilities | Complete any request no layer matched, including unpublished paths (`E-8`) and methods other than `GET`, `HEAD` and `OPTIONS` on a published path (`E-7`); render the rejection page from the method and encoded path; attach the framework's security headers |
| Technologies and frameworks | `finalhandler@2.1.1`, selected inside `app.handle` when no callback is supplied (`node_modules/express/lib/application.js:154`); body built at `node_modules/finalhandler/index.js:107`, headers at `:267-268` |
| Key interfaces and APIs | Internal to `CMP-2`; it exposes no project-facing API. Observable reply: `404 Not Found`, `Content-Type: text/html; charset=utf-8`, 143-byte page for `GET /nope` containing `<pre>Cannot GET /nope</pre>`, with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`. Its own environment resolution falls back to `process.env.NODE_ENV` when the application supplies no `env` (`finalhandler/index.js:68-69`) |
| Data persistence requirements | None; the page is composed per request from the method and path |
| Scaling considerations | Rejection runs inside the framework before any project handler, so it adds no project cost and no state. The rejected set is defined negatively, by what is not registered, so every future route registration narrows it and a catch-all route would eliminate it |

### 5.2.6 CMP-5 — Readiness Notifier

`CMP-5` is one statement block, and it is the system's entire observability surface: `server.once('listening', …)` at `server.js:22-24`, whose callback writes `Server running at http://${hostname}:${port}/` through `console.log`.

| Aspect | Detail |
|---|---|
| Purpose and responsibilities | Announce readiness exactly once, and only after the kernel has granted the bind; carry both coordinate literals into the message so the announced address cannot differ from the bound one |
| Technologies and frameworks | Node.js `EventEmitter` semantics (`once`, so the listener is removed after firing) and the `console` global writing to the process's stdout. No logging library, no formatter, no timestamp |
| Key interfaces and APIs | Consumes the `listening` event of `CMP-1`. Outbound contract: one 41-byte line including the newline, nothing on stderr, then silence — six subsequent requests produced no further output, and stdout stayed at one line after 60+ requests including 50 concurrent (verified, §4.1.2) |
| Data persistence requirements | None; the message exists only in the process's stdout stream, which the operator's terminal or CI log captures |
| Scaling considerations | Output volume is constant per process lifetime regardless of traffic, so no rotation, sampling or rate limit is needed. The gating is the architectural constraint: attaching the message to an `app.listen` callback instead would print readiness on a failed bind, because Express registers a trailing callback on the server's `error` event as well (`C-008`, `D-8`) |

### 5.2.7 CMP-6 — Package Bootstrap Surface

`CMP-6` is the only component that participates in the build rather than the run, and it is the only place where an outbound network call occurs.

| Aspect | Detail |
|---|---|
| Purpose and responsibilities | Declare package identity (`hello_world` `1.0.0`, MIT, author `hxu`) and the single dependency `express ^5.0.0`; name a `main` file; declare the `test` script; record lockfile metadata. It supplies the `node_modules/` tree that makes `require('express')` at `server.js:1` resolvable |
| Technologies and frameworks | npm `11.21.3`, `lockfileVersion` 3 (`package-lock.json:4`), the public npm registry as the only external endpoint (`A-004`). Resolved tree: `express@5.3.0` with 27 direct dependencies and 68 packages installed in total; `express@5.3.0` declares `engines.node >= 18`, while the manifest declares no `engines` |
| Key interfaces and APIs | npm CLI surface: `CI=true npm install --no-package-lock` (the supported path, exit `0`, tree written, lockfile byte-identical), `npm ci` (fails `EUSAGE` because the lockfile records no `express` entry), `npm test` (prints `Error: no test specified`, exit `1`), `npm start` (works only through npm's implicit `node server.js` because no `start` script exists). `node .` fails because `main` names an absent `index.js` (`C-005`) |
| Data persistence requirements | `node_modules/` is the only artefact produced and it is not tracked, so it is regenerable and disposable; `package-lock.json` is tracked but records only the root package (`package-lock.json:6-12`), so it pins nothing about the dependency graph |
| Scaling considerations | One declared dependency expands to 68 installed packages, and the caret range resolves the newest 5.x at every install, so the installed tree can change between builds of the same manifest (`F-006-RQ-003` is the open decision). Build cost is not a runtime concern: the dependency is resolved once per checkout and never consulted while the process serves |

### 5.2.8 CMP-7 — Delivery Documentation Artifact

`CMP-7` executes nothing. It is recorded as a component because it participates in change control: `README.md:2` states the project's role and the instruction not to modify it (`C-001`), and the three files under `blitzy/documentation/` record delivery status, the four open decisions and the two divergences.

| Aspect | Detail |
|---|---|
| Purpose and responsibilities | Record delivery state (Project Guide, 82 lines), value accounting (Value Report, 85 lines) and a specification for the repository's earlier, pre-Express revision (Technical Specifications, 7048 lines); carry the run instructions and the open decisions a reviewer must settle |
| Technologies and frameworks | plain Markdown; no build, lint or rendering step in the repository |
| Key interfaces and APIs | Human review only. Where these documents state a property of the running system, `server.js:1-24` and `package.json:11-13` govern: the Technical Specifications file describes a dependency-free `http`-module revision, which the current module contradicts |
| Data persistence requirements | Tracked files in version control; nothing reads them at runtime |
| Scaling considerations | None; no runtime dependency exists in either direction |

### 5.2.9 Component Interaction Diagram

```mermaid
flowchart TB
    Caller["Caller on loopback"]

    subgraph NodeRuntime["Node.js runtime - boundary B-3"]
        HTTP["http.Server<br/>node:net listener"]
        Parser["HTTP/1.1 parser and timers"]
        SerResp["ServerResponse serialiser"]

        subgraph ExpressApp["express 5.3.0 - boundary B-4"]
            Handle["app.handle<br/>finalhandler selection, X-Powered-By"]
            Router["router 2.3.0<br/>method and path matching"]
            HeadSuppress["Automatic HEAD and generated OPTIONS"]
            Final["finalhandler 2.1.1<br/>404 page, CSP, nosniff"]
        end

        HHome["CMP-3 handler GET /<br/>server.js:8-12"]
        HEvening["CMP-3 handler GET /good-evening<br/>server.js:14-18"]
        Ready["CMP-5 readiness notifier<br/>server.once listening"]
        Stderr["Unhandled error event<br/>stderr and exit 1"]
    end

    Stdout["stdout: 41-byte readiness line"]

    Caller -->|"TCP connect and request bytes"| HTTP
    HTTP --> Parser
    Parser -->|"request event, valid framing"| Handle
    Parser -.->|"400, 408, 431 with Connection close"| SerResp
    Handle -->|"stack exhausted"| Router
    Handle -->|"X-Powered-By Express"| SerResp
    Router -->|"matched GET or HEAD on /"| HHome
    Router -->|"matched GET or HEAD on /good-evening"| HEvening
    Router -->|"OPTIONS on a published path"| HeadSuppress
    Router -->|"no layer matched"| Final
    HHome -->|"200, text/plain, 14 bytes"| SerResp
    HEvening -->|"200, text/plain, 13 bytes"| SerResp
    Final -->|"404, text/html, 143 bytes"| SerResp
    HeadSuppress -->|"200, Allow GET HEAD"| SerResp
    SerResp -->|"status line, headers, body"| Caller
    HTTP -->|"listening event"| Ready
    Ready -->|"console.log once"| Stdout
    HTTP -.->|"error event, no listener"| Stderr
```

Reading notes. Solid edges are exercised on the two published paths; the dashed edges are the fatal startup path and the parser's own rejections, neither of which reaches project code. The diagram shows the one structural asymmetry of the architecture: `CMP-3` writes into `ServerResponse` through the raw Node.js API, so the framework is present as a dispatcher and a header writer but not as a response builder. `node_modules/express/lib/application.js:471-482` is where the two registrations became router layers; `application.js:154` is where the unmatched request acquired `finalhandler`.

### 5.2.10 State Transition Diagram

The system has two state machines: the process and listener lifecycle, drawn here at component granularity, and the per-connection cycle, drawn as Diagram 4.4.5-B. The table after the diagram maps each transition to the component that causes it.

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Configured: CMP-6 resolved, CMP-2 constructed, two routes registered
    Loading --> Aborted: E-2, express unresolvable
    Configured --> Binding: CMP-1 app.listen on 127.0.0.1:3000, CMP-5 listener registered
    Binding --> Ready: kernel grants the bind, listening fires
    Binding --> Aborted: E-1, EADDRINUSE unhandled
    Ready --> Serving: CMP-5 writes the readiness line once
    Serving --> Serving: request answered by CMP-3 or CMP-4, or rejected by CMP-1
    Serving --> Terminated: operator signal E-11, no drain
    Aborted --> [*]
    Terminated --> [*]
```

| Transition | Caused by | Guard or condition | Evidence |
|---|---|---|---|
| `[*]` to Loading | Operator runs `node server.js` or `npm start` | npm resolves the implicit start script | `package.json:6-8`, verified |
| Loading to Configured | `require('express')` at `server.js:1`, then `server.js:3-18` | Dependency installed in `node_modules/` | `server.js:1-18`, verified |
| Loading to Aborted | Module resolution failure (`E-2`) | Absent or incomplete install | verified on a copy without `node_modules/` |
| Configured to Binding | `app.listen(port, hostname)` and the `once('listening')` registration | None — unconditional | `server.js:20-24` |
| Binding to Ready | Kernel grants the port, `listening` emitted | Port 3000 free on `127.0.0.1` | verified |
| Binding to Aborted | Kernel refuses the bind, `error` emitted with no listener (`E-1`) | Another process holds the port | verified, exit `1`, stdout empty |
| Ready to Serving | `CMP-5` writes the line and is removed | One-shot listener | `server.js:22-24`, verified |
| Serving to Serving | Any request outcome: `200`, `404`, `400`, `408`, `431`, or silent idle close | Handlers hold no state, so no outcome changes process state | verified after `400`, `431`, `408`, `404` |
| Serving to Terminated | Operator signal (`E-11`) | No `SIGINT`, `SIGTERM` or `SIGHUP` handler and no `server.close` | `server.js:1-24` |
| Aborted, Terminated to Loading | Operator relaunch | Manual only; no supervisor exists | `C-006`, `R-1`, `R-3` |

### 5.2.11 Sequence Diagrams for Key Flows

**Diagram 5.2.11-A — Startup, bind and readiness, component by component.**

```mermaid
sequenceDiagram
    autonumber
    actor Op as Operator or CI
    participant Mod as server.js module
    participant Loader as Node.js module loader
    participant App as CMP-2 application
    participant Srv as CMP-1 http.Server
    participant OS as OS kernel
    participant Ready as CMP-5 readiness notifier

    Op->>Mod: node server.js
    Mod->>Loader: require express at server.js:1
    Loader-->>Mod: express 5.3.0 factory resolved
    Mod->>Mod: assign hostname 127.0.0.1, port 3000
    Mod->>App: express() at server.js:6
    App-->>Mod: application with default settings, x-powered-by enabled
    Mod->>App: app.get / and app.get /good-evening
    App->>App: router created with caseSensitive false, strict false
    Mod->>App: app.listen 3000, 127.0.0.1 with no callback
    App->>Srv: http.createServer application
    App->>OS: bind and listen on 127.0.0.1:3000
    Mod->>Srv: server.once listening registered
    alt bind granted
        OS-->>Srv: listening
        Srv-->>Ready: listening event fires once
        Ready-->>Op: stdout 41-byte readiness line
    else port held
        OS-->>Srv: error EADDRINUSE
        Srv-->>Op: stderr unhandled error report, exit 1, no readiness line
    end
```

Reading notes. The order of the last three messages is the whole of `F-005`: the `once('listening')` registration happens after the bind is requested but in the same tick, so the line can only follow a granted bind. The absence of a callback argument to `app.listen` is deliberate — with one, Express would register it on `error` as well (`node_modules/express/lib/application.js:602-604`) and the `else` branch would print a readiness line instead of failing.

**Diagram 5.2.11-B — Request path across the components, including both rejections.**

```mermaid
sequenceDiagram
    autonumber
    actor Caller as Caller on loopback
    participant Srv as CMP-1 http.Server
    participant Parser as Node.js HTTP parser
    participant App as CMP-2 application
    participant Router as router 2.3.0
    participant H as CMP-3 route handlers
    participant Fin as CMP-4 finalhandler

    Caller->>Srv: TCP connect and HTTP/1.1 request line
    Srv->>Parser: parse request line and headers
    alt framing invalid, oversized or stalled
        Parser-->>Caller: 400 or 431 or 408 with Connection close
    else framing valid
        Parser->>App: request event with IncomingMessage and ServerResponse
        App->>App: set X-Powered-By Express, swap prototypes
        App->>Router: match method then path, query discarded
        alt published path with GET or HEAD
            Router->>H: invoke handler for that path
            H->>H: statusCode 200, Content-Type text/plain, res.end literal
            H-->>Srv: response complete, req never read
            Srv-->>Caller: 200 OK, Content-Length 14 or 13, body per route
        else OPTIONS on a published path
            Router-->>Srv: 200 with Allow GET, HEAD and 9-byte body
            Srv-->>Caller: 200 OK
        else unpublished path or other method
            Router->>Fin: no layer matched
            Fin->>Fin: build Cannot METHOD path page, CSP and nosniff
            Fin-->>Srv: 404 text/html, 143 bytes for GET /nope
            Srv-->>Caller: 404 Not Found
        end
        Srv->>Srv: keep socket idle for keep-alive reuse
    end
```

Reading notes. `CMP-3` sends exactly one logical message — the three-statement write sequence — and receives no request data, which is why the two replies cannot vary with input. Both rejection families terminate at the caller inside the same exchange, and neither leaves the process in a degraded state: after `400`, `431` and `404` replies both published paths still answered `200` (verified, §4.4.3). Idle sockets are torn down by the runtime after about 6.0 s without a response, which is the only transition in this flow that project code cannot observe.


## 5.3 Technical Decisions

Seven decisions define this architecture: `AD-1` to `AD-7`. Each is recorded here with the alternatives it displaced, the consequences it carries and the evidence that it is the decision the code actually implements. All seven carry status **Accepted**; none was reversed, and two of them — `AD-3` and `AD-5` — follow from the project's fixture role (`C-001`) rather than from a measurement.

### 5.3.1 Architecture Style Decision and Tradeoffs

**AD-1 — One process, one module, stateless HTTP service.** **AD-6 — Dispatch delegated to a framework router rather than manual URL branching.**

| Option considered | Verdict | Tradeoff accepted | Evidence |
|---|---|---|---|
| Single process, flat three-role structure (composition root, framework dispatch, literal handlers) | Chosen | Framework defaults define the rejection envelope and headers; the module owns no abstraction of its own | `server.js:1-24` |
| Layered design with service and domain tiers | Rejected | No behaviour to place in a second tier: both replies are literals and nothing is computed | `server.js:11, 17` |
| Multi-instance deployment (cluster, workers, several ports) | Rejected | Port `3000` is a literal and the bind is loopback, so a second instance fails with `EADDRINUSE`; capacity is vertical only | `server.js:3-4, 20`, `E-1`, `C-006` |
| Keep `node:http` and branch on `req.url` inside one catch-all handler | Rejected | The predecessor's shape at `9a12e26`; it answered every path identically, so a mistyped request could not be distinguished from a correct one | commit `59dcfa5`, `F-003` |
| Register routes with Express and inherit its defaults | Chosen | Case-insensitive, trailing-slash-tolerant matching, `HEAD`/`OPTIONS` synthesis and an HTML `404` page all arrive unrequested | `server.js:8, 14`, `C-009`, `E-7`, `E-8` |
| Configure Express for strict, case-sensitive matching | Not applied | Would change both published routes and is left as the open reviewer decision `F-003-RQ-003` | Project Guide §4 divergence 2 |

| Property of the chosen style | Benefit | Cost accepted |
|---|---|---|
| One artefact, 24 lines, one file to read | The whole architecture fits in a review; no generated or vendored code stands between a maintainer and either reply | No separation of concerns: dispatch, contract and startup share one module |
| No middleware chain | Dispatch costs two layer comparisons; there is no ordering or configuration to reason about | Response helpers are bypassed, so framework behaviour (`ETag`, content negotiation) is unavailable without adding code |
| Statelessness | Concurrency needs no coordination; a restart loses nothing | `AD-3` and `AD-4` foreclose any future feature that needs memory |
| Framework-owned rejection | `F-003` arrived with no code | The rejected set is defined by absence, so a new registration silently narrows it |
| No configuration surface | The fixture cannot be relocated or widened by environment, which is the property harnesses rely on | The same literals must be edited to move the service, and a shared host needs a private loopback to run it |

### 5.3.2 Communication Pattern Selection

**AD-2 — Synchronous in-process function dispatch behind a synchronous HTTP request-response contract.**

| Pattern | Verdict | Rationale | Evidence |
|---|---|---|---|
| HTTP request-response over a persistent connection | Chosen | The contract is two constant entities fetched over a known loopback address; keep-alive reuse was verified with three requests on one socket | `server.js:20`, verified |
| In-process synchronous invocation from router to handler | Chosen | Dispatch and reply construction happen in one tick with no `await`, I/O or callback | `server.js:9-11, 15-17` |
| Asynchronous callback or promise chain | Rejected | There is no I/O to await: both replies are literals | no `async` or `await` in `server.js:1-24` |
| Message queue, pub/sub or event streaming | Rejected | No producer, broker, consumer, ordering or dead-letter concern exists; the only registered event listener is the one-shot `listening` handler | `server.js:22` |
| Inter-process or RPC call | Rejected | One process holds every component; there is no second process to call | `server.js:1-24` |
| Outbound webhook or callback to the caller | Rejected | The process opens no outbound connection; the registry is contacted at install time only | `server.js:1`, §3.4 |

The protocol is HTTP/1.1 as defined by RFC 9112 with the semantics of RFC 9110, which Node.js's built-in parser and Express's router implement; the repository cites no RFC and adds no protocol layer of its own. Three properties of that protocol choice are load-bearing here: `HEAD` is answered from a `GET` registration, `OPTIONS` is answered by the router's generated responder, and connection reuse is the runtime's default for HTTP/1.1 clients. No content negotiation occurs — both replies are `text/plain` regardless of `Accept`, because the handler sets the header literally.

### 5.3.3 Data Storage Solution Rationale

**AD-3 — No data store; both replies are compiled into the module.**

| Option considered | Verdict | Rationale | Evidence |
|---|---|---|---|
| No store; literals in the module | Chosen | The data set is two strings and two coordinates; a store would hold nothing that the source already holds | `server.js:3-4, 11, 17` |
| Relational or document database | Rejected | Would add the project's second declared dependency, its first outbound client, a schema and a migration step | `package.json:11-13`, §3.5 |
| File-based configuration or content | Rejected | The process performs no filesystem operation; the coordinates cannot be overridden by design | `server.js:1-24`, `C-002` |
| Session or cookie store | Rejected | No identity or continuity across requests exists; no cookie middleware is mounted | §2.3.4 |
| In-memory application state | Chosen, in the narrow sense | Four objects live in the process — route table, server handle, one-shot listener, per-connection sockets — and none carries a reply decision | §4.3.1 |

The consequence is that persistence obligations are absent rather than deferred: no backup, restore, replication, retention, consistency model or schema-versioning requirement applies, and a restart loses nothing because nothing accumulated. The cost is that any future need to vary a reply by stored data is a manifest-level change — a new dependency, the first outbound connection and a new configuration surface — which `README.md:2` currently prohibits.

### 5.3.4 Caching Strategy Justification

**AD-4 — No cache layer and no cache directives.**

| Candidate | Verdict | Rationale | Evidence |
|---|---|---|---|
| Application cache or memoisation | Absent | Nothing is computed per request, so there is no result to store | `server.js:11, 17` |
| HTTP caching headers (`Cache-Control`, `ETag`, `Last-Modified`) | Absent by omission | Both handlers terminate with `res.end` and set only `Content-Type`, so Express's `etag` (`AD-4` relevant package `etag@1.8.1`) never runs; verified responses carry none of the three headers | `server.js:9-11`, verified |
| Conditional-request handling (`If-None-Match`, `If-Modified-Since`) | Absent | With no validator emitted, no caller can send a conditional request that would match | verified |
| Shared or reverse-proxy cache | Absent | No proxy is part of the system, and the loopback bind means none is interposed | `server.js:3`, §5.2.2 |
| Caller-side caching | Permitted and unmanaged | The contracts are constant, so a caller that caches either reply observes no difference; the repository neither requires nor forbids it | `F-001-RQ-001`, `F-002-RQ-001` |

RFC 9111 defines how caches interpret the absence of directives; this system emits no field of its own, so the only caching-relevant headers on a verified response are `Date` and the computed `Content-Length`. Adding a validator would be the first behaviour in either handler that depends on the request, which is why it is not a neutral change.

### 5.3.5 Security Mechanism Selection

**AD-5 — The loopback bind is the sole access control; no authentication, authorization or transport security.**

| Mechanism | Verdict | Rationale | Evidence |
|---|---|---|---|
| Bind to `127.0.0.1` | Chosen, and the only control | Confines every connection to the same host or network namespace; a non-loopback source is refused by the kernel before the process is involved | `server.js:3`, `E-10`, `A-001` |
| Authentication (token, basic, JWT, session) | Absent | There is no caller identity to establish: both handlers ignore `req`, and no credential is read or stored anywhere | `server.js:8-18`, §3.4.2 |
| Authorization model | Absent | The two published paths are equally reachable; there is no resource or role to protect | `server.js:8-18` |
| TLS or HTTPS | Absent | Cleartext HTTP on loopback; no `https` module, certificate or TLS option exists | `server.js:1, 20` |
| Configuration path that would widen exposure | Absent by design | `HOST` and `PORT` in the environment have no effect, so a deployment cannot silently make the service reachable | `C-002`, verified |
| Input sanitisation | Not applicable | No request value reaches a response; output is a literal | `server.js:9-11, 15-17` |
| Framework security headers on the rejection path | Present, framework-supplied | `finalhandler` sends `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` with the `404` page, whose body reflects the method and path inside `<pre>` | `finalhandler/index.js:267-268`, verified |

Two exposures are accepted knowingly. Express sends `X-Powered-By: Express` on every response because `x-powered-by` is enabled by default and no `app.disable('x-powered-by')` exists (`node_modules/express/lib/application.js:94, 160-161`), which advertises the framework to any caller. And the `404` page reflects the request target, so the safety of that reply rests on the framework's escaping rather than on project code. Both are confined to loopback, which is what makes them acceptable; exposing the listener would require authentication, TLS and a change to the coordinates together.

### 5.3.6 Startup Signalling Decision

**AD-7 — Readiness is signalled from the server's `listening` event, not from an `app.listen` callback.**

| Aspect | Detail |
|---|---|
| Context | Express 5.3.0 wraps a trailing `app.listen` callback with `once()` and registers it on the server's `error` event as well as `listening` (`node_modules/express/lib/application.js:602-604`). A callback form would therefore announce readiness on a failed bind and consume Node.js's diagnostic |
| Decision | Call `app.listen(port, hostname)` with no callback (`server.js:20`), capture the returned server, and attach the readiness line to `server.once('listening', …)` (`server.js:22-24`) |
| Alternatives rejected | A trailing callback (prints a false readiness line); an `error` listener that logs and exits (would suppress Node.js's own diagnostic and duplicate it) |
| Consequences | A failed bind now exits `1` with Node.js's unhandled-error report and no readiness line, which is the behaviour the harness needs; the readiness contract is a raw Node.js event, not an Express API, so it survives a framework upgrade; the message text is a literal that consumers time against and must not be reworded without coordination |
| Status | Accepted, realized in commit `a36702e`; recorded as Project Guide §4 divergence 1 and constraint `C-008` |

### 5.3.7 Decision Tree Diagram

The tree below is the chain of questions that yields the seven decisions, with the rejected branch of each question shown.

```mermaid
flowchart TB
    Q1{"Does any capability need state<br/>that outlives one request?"}
    A3["AD-3: no store<br/>both replies are literals"]
    R1["Rejected: database or session store<br/>first outbound client, schema, migration"]

    Q2{"Is any value computed per request<br/>that a cache could save?"}
    A4["AD-4: no cache layer and no cache headers<br/>etag and fresh arrive installed but idle"]
    R2["Rejected: application cache<br/>nothing to invalidate, one more dependency"]

    Q3{"Must work run as separate processes<br/>or across hosts?"}
    A1["AD-1 and AD-2: one process, one socket<br/>synchronous in-process dispatch"]
    R3["Rejected: cluster, worker, queue or RPC<br/>no shared state, port 3000 is a literal"]

    Q4{"Should dispatch branch on the request target<br/>inside a handler, or delegate to a router?"}
    A6["AD-6: delegate to the Express router<br/>two app.get registrations, defaults inherited"]
    R4["Rejected: manual branching on node:http<br/>hand-written matching and 404 needed"]

    Q5{"Who is allowed to reach the listener?"}
    A5["AD-5: loopback bind only<br/>no authentication, authorization or TLS"]
    R5["Rejected: public bind with authentication<br/>contradicts C-001 and C-002"]

    Q6{"When may readiness be announced?"}
    A7["AD-7: server.once listening<br/>app.listen callback form rejected"]
    R6["Rejected: trailing app.listen callback<br/>Express registers it on error too, C-008"]

    Q1 -->|"No: two constant literals"| A3
    Q1 -->|"Yes"| R1
    A3 --> Q2
    Q2 -->|"No: nothing is computed"| A4
    Q2 -->|"Yes"| R2
    A4 --> Q3
    Q3 -->|"No: stateless and single-host"| A1
    Q3 -->|"Yes"| R3
    A1 --> Q4
    Q4 -->|"Yes: express is the one dependency"| A6
    Q4 -->|"Manual branching"| R4
    A6 --> Q5
    Q5 -->|"Loopback is sufficient"| A5
    Q5 -->|"Public exposure required"| R5
    A5 --> Q6
    Q6 -->|"Gate on the bind outcome"| A7
    Q6 -->|"Announce from the callback"| R6
```

Reading notes. Each rejected branch is the alternative an architect would otherwise have to justify again; keeping them visible is what makes the accepted set auditable. Two questions have answers that are consequences rather than choices: `Q1` follows from the contract being two literals, and `Q5` follows from `README.md:2` fixing the project as a same-host fixture.

### 5.3.8 Architecture Decision Records

| ADR | Context | Decision | Consequences |
|---|---|---|---|
| `AD-1` Single-process stateless service | Two constant replies on a fixed address; no state, no computation, no scaling target | One module, one process, one socket, flat structure | Whole architecture reviewable in 24 lines; framework defaults become contract; capacity is vertical only; `C-006` |
| `AD-2` Synchronous in-process dispatch over HTTP request-response | The contract is inherently request-response and both replies are literals | Router invokes the handler synchronously; no queue, RPC or callback | Single-tick replies, no coordination; no asynchronous extension path without new code |
| `AD-3` No data store | The data set is four literals; a store would add egress and a configuration surface | Replies and coordinates compiled into `server.js`; nothing persisted | No backup, migration or consistency obligation; any data-driven reply needs a manifest change |
| `AD-4` No caching layer | Nothing is computed and nothing invalidates | Handlers set only `Content-Type`; no cache or validator headers | No conditional-request support; a future validator would make behaviour depend on the request |
| `AD-5` Loopback as sole access control | The consumer runs on the same host and the project must not be reshaped | Bind `127.0.0.1`; no authN, authZ or TLS | No credential surface to manage and exposure cannot be widened by configuration; `X-Powered-By` and the reflecting `404` page remain disclosed to local callers |
| `AD-6` Framework router over manual branching | A second reply needed to coexist with an unchanged first reply | Two `app.get` registrations; Express defaults for matching and rejection | `F-003` for free; widening of the accepted set (`HEAD`, `OPTIONS`, case, trailing slash) accepted as `C-009` |
| `AD-7` Readiness from the `listening` event | Express registers a trailing `app.listen` callback on `error` too | `server.once('listening', …)` with no callback to `app.listen` | False readiness impossible; fatal failures surface as unhandled errors with exit `1`; the message text becomes a consumer-facing contract |

### 5.3.9 Architectural Assumptions

The architectural assumptions are those recorded as `A-001` to `A-006` in Section 2.4.7, restated here for the decisions they bound.

| Assumption | Architectural effect | Basis |
|---|---|---|
| `A-001` The consumer runs on the same host or network namespace | Makes `AD-5` sufficient: no authentication, no TLS, no proxy | `server.js:3`; no configuration widens the bind |
| `A-002` The two replies are the whole asserted contract | Bounds the architecture to dispatch and literals; no further endpoint is implied | `README.md:2` |
| `A-003` Readiness is discovered from the stdout line or by probing the address | Makes `AD-7` load-bearing rather than informational | `server.js:22-24`, `server.js:3-4` |
| `A-004` `express` is installed from the public registry at build time | Places the only outbound call in `CMP-6` and keeps `CMP-1` to `CMP-5` free of egress | `package.json:11-13`; no vendored copy exists |
| `A-005` The tracked lockfile stays unchanged | Forces the install path to `npm install --no-package-lock` and leaves `npm ci` unusable | Project Guide §2 and §5 |
| `A-006` Any Node.js version Express 5 accepts is usable | The runtime floor of `>= 18` lives in the dependency, not the manifest, so nothing fails fast | `express@5.3.0` `engines`; verification used `v22.23.5` |

One assumption is architectural rather than operational and is worth stating separately: the repository assumes **a single consuming harness at a time**. Nothing enforces concurrency limits, and the runtime's defaults (listen backlog 511, keep-alive 5 s, header timeout about 88.6 s) are the only admission control in the system.


## 5.4 Cross-Cutting Concerns

The cross-cutting concerns of this system are settled more by absence than by implementation. Each sub-section below states what exists, what does not, and what the absence obliges an operator to supply from outside the repository. Error states `E-1` to `E-14` and recovery procedures `R-1` to `R-4` are those enumerated in Section 4.1.

### 5.4.1 Monitoring and Observability

The system emits exactly three observable signals, and all three are produced by the process boundary rather than by instrumentation: one stdout line at startup, the exit status, and the HTTP replies themselves.

| Signal | Available | Consumer | What it establishes |
|---|---|---|---|
| Readiness line `Server running at http://127.0.0.1:3000/` | Yes, once per process (`server.js:22-24`) | Operator terminal or CI log | The port was granted; the service is bound and able to accept connections |
| Process exit status and stderr diagnostic | Yes, fatal paths only (`E-1`, `E-2`) | Operator or CI | The process did not start, and why |
| HTTP replies on both published paths | Yes, per request | The external harness | The reply contract holds; the two replies are the only correctness assertion the system can be probed for |
| Socket state in the host's network table | Yes, host-provided | Operator | The listener exists on `127.0.0.1:3000` |
| Metrics, counters, histograms | No | — | No metric endpoint, exporter or agent exists |
| Health or liveness endpoint distinct from the two replies | No | — | Only two `app.get` registrations exist; a probe of `/` cannot distinguish a wrong body from a right one unless the body is asserted |
| Distributed tracing or request identifiers | No | — | No trace context, span or correlation value exists |
| Alerting or error tracking | No | — | No sink is configured; nothing in the branch can page or notify |

The observability approach is therefore **probe-based and external**. The only way to know that the service is both alive and correct is to assert the two reply contracts from a harness on the same host, which is what the consuming integration already does (`A-002`). Three consequences follow. A process that is running but serving a wrong reply is indistinguishable from a healthy one by any in-repository signal, because the readiness line has already been written and no further output is produced (`C-007`). An outage is visible at the caller as `ECONNREFUSED` (`E-12`) rather than as a signal from the service. And because the readiness line is gated on the bind (`AD-7`), the absence of the line is itself a reliable failure signal: a process that printed nothing did not take the port.

### 5.4.2 Logging and Tracing

| Aspect | As implemented |
|---|---|
| Logging framework | None. No logger dependency is declared or installed; the only output statement is `console.log` at `server.js:23` |
| Log format | One unstructured plain-text line, no timestamp, level, component, request identifier or structured field |
| Sink | The process's stdout stream only; no file, syslog, collector or remote destination |
| Request logging | Absent. Neither handler writes anything, so stdout stays at one line after 60+ requests including 50 concurrent (verified) |
| Startup logging | One line per process lifetime from the one-shot `listening` listener; the listener is removed after firing, so the volume is constant regardless of traffic |
| Error logging from project code | Absent — no `try`, `catch` or `console.error` exists in `server.js:1-24` |
| Error logging from the framework | Express's `logerror` writes to `console.error` only when the application's `env` is not `test` (`node_modules/express/lib/application.js:615-618`), and only for errors bubbled through the stack — a path neither handler can reach |
| Environment influence | `process.env.NODE_ENV` is read by Express (`application.js:91`, default `development`) and is the sole environment value that changes any framework behaviour; project code reads no environment variable |
| Tracing | Absent. No instrumentation, no span, no context propagation, no `traceparent` handling |
| Correlation | Impossible: there is no request identifier anywhere, and no request-derived value is available to log even if a logger were added |

The logging strategy is thus a single startup announcement, chosen because the readiness contract needs a signal that cannot be confused with traffic. Its limitation is symmetrical: nothing in the running system records that a request was served, rejected or malformed, so the only record of a request is the one the caller holds. Anyone operating the service must capture stdout from the launching process and must rely on the harness for per-request evidence.

### 5.4.3 Error Handling Patterns

#### 5.4.3.1 Error Ownership and Error Classes

Project code handles no error. `server.js` contains no `try`, no `catch`, no four-argument error middleware, no `process.on` handler and no validation; every failure class is owned either by the Node.js runtime or by Express, and the project's only contribution is the readiness gating that keeps a bind failure from being misreported as success.

| Error class | Owned by | Observable outcome | Process state after |
|---|---|---|---|
| `E-1` port `3000` held | OS kernel, surfaced as an unhandled `error` event on the server | stderr `EADDRINUSE` report, exit `1`, stdout empty, no readiness line | Aborted — terminal |
| `E-2` `express` unresolvable | Node.js module loader at `server.js:1` | stderr `Cannot find module 'express'`, exit `1`, no readiness line | Aborted — terminal |
| `E-3`, `E-4`, `E-5`, `E-6` malformed, oversized, stalled or unrecognised request framing | Node.js HTTP parser and timers | `400`, `431` or `408` with `Connection: close`, before any project statement runs | Healthy |
| `E-7`, `E-8` non-`GET` method on a published path, or unpublished path | Express router and `finalhandler` | `404` with `text/html` page and framework security headers | Healthy |
| `E-9` idle kept-alive connection | Node.js HTTP server | Socket destroyed silently after about 6.0 s, no response | Healthy |
| `E-10`, `E-12` non-loopback source, or caller connects while the service is down | OS kernel / caller's TCP stack | Refused before or outside the process | Unaffected / not running |
| `E-11` operator terminates the process | OS kernel | In-flight responses cut, port released, no drain | Terminated — terminal |
| `E-13` `npm ci` against the delivered lockfile | npm | `EUSAGE`, exit `1`, `express@5.3.0` and eleven transitive packages reported missing | Not started |
| `E-14` exception inside a route handler | — | Unreachable: each handler is three literal writes with no I/O, no `await` and no external state | Not applicable |

Three patterns define the handling. **Fail fast and loud at startup**: neither `E-1` nor `E-2` has a fallback port, retry or alternate registry, so the process exits and the operator learns the reason from stderr. **Deterministic reply for request-time failure**: every request-time class produces a status code and leaves the process healthy, verified by both published paths still answering `200` after `400`, `431`, `408` and `404`. **No application error surface**: because `E-14` is unreachable, the system can never emit a `5xx`, and there is consequently no error middleware, no error body of the project's own and no error-status path to configure.

#### 5.4.3.2 Error Handling Flow Diagram

```mermaid
flowchart TB
    Event["Process launch or inbound request"]

    subgraph StartupFamily["Startup failure family - fatal, terminal"]
        ModQ{"Is express resolvable at server.js:1?"}
        E2["E-2: Cannot find module express<br/>stderr, exit 1, no readiness line"]
        BindQ{"Is 127.0.0.1:3000 bindable?"}
        E1["E-1: unhandled error event, EADDRINUSE<br/>stderr, exit 1, no readiness line"]
        R2["R-2: install dependencies, relaunch"]
        R1["R-1: free the port, relaunch"]
    end

    subgraph RequestFamily["Request failure family - process stays healthy"]
        FrameQ{"Is framing valid and complete?"}
        ParserErr["E-3 or E6: 400 Bad Request<br/>E-4: 431, E-5: 408 after about 88.6 s<br/>Connection close"]
        MatchQ{"Does a route layer match?"}
        NotFound["E-7 or E-8: 404 from finalhandler<br/>text/html, CSP default-src none, nosniff"]
        Reply["200 reply: CMP-3 handler or generated OPTIONS responder"]
        IdleQ{"Does the socket idle past about 6.0 s?"}
        Idle["E-9: socket destroyed, no response written"]
        R4["R-4: caller corrects its request<br/>nothing to do inside the system"]
    end

    Event -->|"launch"| ModQ
    ModQ -->|"no"| E2
    E2 --> R2
    ModQ -->|"yes"| BindQ
    BindQ -->|"no"| E1
    E1 --> R1
    BindQ -->|"yes"| Reply

    Event -->|"request"| FrameQ
    FrameQ -->|"no"| ParserErr
    ParserErr --> R4
    FrameQ -->|"yes"| MatchQ
    MatchQ -->|"no"| NotFound
    NotFound --> R4
    MatchQ -->|"yes"| Reply
    Reply --> IdleQ
    IdleQ -->|"yes"| Idle
    Idle --> R4
```

Reading notes. The arrow from a granted bind to `Reply` is the one link joining the two families: a process only serves after `CMP-5` has announced readiness, so a caller that times its first request from the line never observes the interval in which the listener is bound but unannounced. The two fatal nodes are the only ones with no HTTP status, and the only two whose recovery edges leave the process (`R-1`, `R-2`). Every error node in the request family returns to a healthy state, which is why no circuit breaker, retry budget or dead-letter path exists anywhere in the architecture.

#### 5.4.3.3 Recovery Paths

| Procedure | Trigger | Action | Verified outcome |
|---|---|---|---|
| `R-1` Clear a port conflict | `E-1` | Stop the process holding `127.0.0.1:3000`, relaunch, await the readiness line | A second launch after the port was released printed the line and served both paths |
| `R-2` Install dependencies | `E-2`, `E-13` | Run `CI=true npm install --no-package-lock` from the repository root, then launch | Exit `0`, 68 packages installed, `express@5.3.0`, tracked lockfile unchanged |
| `R-3` Restart after termination or crash | `E-11`, crash | Relaunch `node server.js` and await the readiness line; the one-shot listener is registered again at module load | Verified across repeated starts |
| `R-4` Recover from a rejected request or a closed idle socket | `E-3` to `E-9` | Nothing inside the system: the process stayed healthy with one line on stdout and nothing on stderr; the caller corrects or re-sends | Verified |

None of the four is automated, and none is triggered by anything inside the process: no supervisor, service unit or container definition exists in the repository (Project Guide §3, fourth row).

### 5.4.4 Authentication and Authorization Framework

The system has no authentication framework and no authorization model. It has one access control, and that control is the bind address.

| Control | Present | Mechanism | Evidence |
|---|---|---|---|
| Network confinement | Yes, and it is the only control | Listener bound to the literal `127.0.0.1`; non-loopback sources are refused by the kernel before the process is involved | `server.js:3`, `E-10` |
| Authentication | No | No credential is read, stored or validated; neither handler reads `req`; no auth dependency is declared | `server.js:8-18`, `package.json:11-13` |
| Authorization | No | The two published paths are equally reachable; there is no identity, role or resource to check | `server.js:8-18` |
| Transport security | No | Cleartext HTTP on loopback; no `https` module, certificate or TLS option | `server.js:1, 20` |
| Session or cookie handling | No | No cookie parser or session store is mounted | §2.3.4 |
| Secret management | No | No `process.env` reference, `.env` file, secret literal or vault client in the branch | `server.js:1-24` |
| Audit trail | No | No request is recorded anywhere | `server.js:22-24` |

Two properties of this posture matter for anyone extending it. First, exposure cannot be increased by configuration: `HOST` and `PORT` in the environment have no effect (verified), so the bind cannot be widened without editing `server.js:3`. Second, if the service were ever to be exposed off-host, four mechanisms would have to be added together — a widened bind, TLS, authentication and per-path authorization — because the current design has no partial state in which any one of them is sufficient alone. Express's disclosure headers are part of the same picture: `X-Powered-By: Express` is sent on every response (`node_modules/express/lib/application.js:160-161`, enabled by default at `:94`) and is not disabled, and the `404` page reflects the request method and path inside `<pre>`, so the safety of that reply rests on the framework's escaping.

### 5.4.5 Performance Requirements and Service Level Agreements

No performance requirement, service level objective, latency budget, throughput figure, availability target or error-rate target exists in the repository, and none is enforced in code (`C-010`, §1.2.3.3). The figures below are framework and OS defaults or observed values from verification; they describe the system as built, not commitments it makes.

| Dimension | Position in the repository | Observed or configured value |
|---|---|---|
| Latency target | None recorded | Not measurable as a target; handler work is three synchronous literal writes with no I/O, so a reply closes in the same tick |
| Throughput target | None recorded | Not asserted; 50 concurrent requests (25-way parallelism) all returned `200` in verification |
| Availability target | None recorded | Not asserted; availability is bounded by manual restart, since no supervisor exists |
| Capacity model | One process, one socket, one port | Listen backlog 511; keep-alive advertised as `Keep-Alive: timeout=5`; idle sockets destroyed at about 6.0 s |
| Resource behaviour | Constant per process | stdout stays at one line regardless of traffic; no per-request allocation beyond the literal; no growth over 60+ requests |
| Timeouts | Runtime defaults, not configured | `408` on stalled headers at about 88.6 s; idle kept-alive close at about 6.0 s |
| Load testing | Absent | No benchmark, load script or measurement harness in the repository |
| Error rate | Not recorded | Deterministic: a request either matches a path and returns `200`, or is rejected by the runtime or the framework; no `5xx` path exists (`E-14`) |

The performance envelope is therefore set by the listener, not by application work. A single process on a single loopback socket cannot be scaled horizontally on the same host because the port is a literal (`C-006`), so the only levers are vertical capacity and the backlog default. The one quantitative figure the repository does record concerns the delivery rather than the service: the Value Report accounts 14 engineer-hours and the Project Guide records 96.6% completion.

### 5.4.6 Disaster Recovery

There is nothing to recover in the data sense, and the recovery procedures are operator actions rather than automated mechanisms.

| Disaster-recovery concern | Position | Evidence |
|---|---|---|
| Recovery point objective | Not applicable — the system persists nothing, so no data can be lost on restart | §3.5, `server.js:1-24` |
| Recovery time objective | Not recorded; measured by the operator's reaction time, because nothing restarts the process automatically | `C-006`, Project Guide §3 |
| Backup and restore | Not applicable — no store, no file written, no session state | `server.js:1-24` |
| Replication and failover | Absent — one process, one socket, loopback only | `server.js:3-4, 20` |
| Artefact recovery | The tracked source tree in version control is the entire recoverable artefact; `node_modules/` is regenerated by `npm install --no-package-lock` | `package.json:11-13`, `R-2` |
| Crash recovery | Manual relaunch (`R-3`); the process exits on an unhandled `error` event and nothing brings it back | `E-1`, `R-3` |
| Graceful shutdown and drain | Absent — no signal handler and no `server.close`, so in-flight responses are cut and the port is released immediately | `E-11`, `server.js:1-24` |
| Health verification after recovery | Probe both published paths and assert status, media type and body; the readiness line alone confirms only that the bind succeeded | `F-001-RQ-001`, `F-002-RQ-001` |
| Configuration recovery | Not applicable — the coordinates are compiled in, so there is no configuration artefact to restore or drift | `server.js:3-4`, `C-002` |

The availability consequence is explicit: a crash or an operator termination leaves the service down until a person runs `node server.js` again, and a restart is safe precisely because the system is stateless. The single precondition for a successful restart is that port `3000` is free and `node_modules/` is present; if the port is held, `R-1` applies, and if the dependency is absent, `R-2` applies.

### 5.4.7 Cross-Cutting Concern Summary

| Concern | Implemented mechanism | Gap an operator must cover | Evidence |
|---|---|---|---|
| Monitoring and observability | One readiness line, exit status, HTTP replies, socket state | Liveness and correctness probing from an external harness; no metrics, health endpoint or alerting | `server.js:22-24`, §5.4.1 |
| Logging and tracing | One unstructured startup line on stdout | Request-level records, correlation and trace context; stdout capture at the launching process | `server.js:23`, §5.4.2 |
| Error handling | Runtime and framework defaults; readiness gated on the bind; fail-fast startup | Any retry, restart supervision or error notification | `E-1` to `E-14`, `C-008` |
| Authentication and authorization | Loopback bind as the sole control | Everything else, if exposure is ever required: bind, TLS, authentication, authorization | `server.js:3`, `AD-5` |
| Performance and SLAs | None declared; runtime defaults and a constant per-request cost | Any target, measurement or load test; horizontal capacity | `C-010`, §5.4.5 |
| Disaster recovery | Statelessness makes restart safe; four manual procedures | Backup-free recovery is automatic, but restart itself is manual and undrained | `R-1` to `R-4`, `C-006` |
| Change safety | `npm test` fails by design; no linter or type checker | Any regression guard for either reply | `package.json:7`, `C-004`, `C-007` |

Every gap in that table traces to the same cause: the system is a same-host integration fixture whose contract is two constant replies, and it was built to be small enough that its whole behaviour is visible in 24 lines. The four open delivery decisions in Project Guide §3 — merge the branch, settle the lockfile, add an automated check, decide start and supervision — are exactly the items this table marks as absent, and none of them is implemented in the branch.


## 5.5 References

**Repository files cited as evidence.**

- `server.js` — the entire runtime surface of `CMP-1`, `CMP-2`, `CMP-3` and `CMP-5` (24 lines, 537 bytes): `require('express')` at line 1 as the sole import; `hostname = '127.0.0.1'` at line 3 and `port = 3000` at line 4 as the fixed coordinates; `express()` at line 6; the two `app.get` registrations at lines 8-12 and 14-18 with the three-statement response idiom that never reads `req`; `app.listen(port, hostname)` with no callback at line 20; and the one-shot `server.once('listening', …)` readiness line at lines 22-24. Establishes the absence of middleware, configuration, error handling, persistence, signal handling and outbound clients.
- `package.json` — the packaging component `CMP-6` and feature `F-006` (13 newlines, 308 bytes): identity `hello_world` `1.0.0` (lines 2-4), `main` naming an absent `index.js` (line 5), the intentionally failing `test` script (line 7), author and MIT licence (lines 9-10), and `"dependencies": { "express": "^5.0.0" }` (lines 11-13). Its absent keys establish that no `engines` constraint and no `start` script exist.
- `package-lock.json` — `lockfileVersion` 3 with `requires: true` (lines 3-4) and a `packages` map holding only the root package record (lines 6-12). Establishes that no `express` entry is recorded, which is the basis of error state `E-13` and of the lockfile-preserving install path.
- `README.md` — title `hao-backprop-test` (line 1) and "test project for backprop integration. Do not touch!" (line 2). Establishes the fixture role (`C-001`), the change-control boundary behind `AD-1`, `AD-3` and `AD-5`, and the external integration named in Section 5.1.4.
- `blitzy/documentation/` — the delivery records that form `CMP-7`: `Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` (82 lines: delivery status, the four open decisions, the two divergences, run instructions), `Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` (85 lines: 14 engineer-hours, 9 reviews, 8 test runs) and `Technical Specifications.md` (7048 lines, a specification of the earlier pre-Express revision). Cited for the open decisions behind `AD-7`, `F-003-RQ-003` and `F-006-RQ-003`, and for the divergence between an `app.listen` callback and the `listening` event.
- Repository root (`""`) — confirmed to hold the four source files plus `blitzy/documentation/` and no configuration, container, CI, test or infrastructure file; the untracked `tech_spec.md` at the root is a byte-identical copy of `blitzy/documentation/Technical Specifications.md` and was not used as behavioural evidence.

**Git history.**

- Commits `296f9d0` (declare `express` in the manifest), `59dcfa5` (replace the `http` catch-all handler with two Express registrations) and `a36702e` (gate the readiness log on a successful bind) — establish which architecture decisions are project choices, in particular `AD-6` and `AD-7`, and identify the pre-Express predecessor state at `9a12e26`.
- Branch state `abk-8313-qa` at `efe3107`, with `main` at `edfc6e8` — establishes the delivered revision the whole section describes.

**Installed dependency tree (produced by `CI=true npm install --no-package-lock`, not tracked).**

- `node_modules/express/lib/application.js` — `defaultConfiguration` and its settings including `x-powered-by` enabled at line 94 and the `env` value from `process.env.NODE_ENV` at line 91; the router's `caseSensitive` and `strict` flags at lines 74-76; `app.handle` with `finalhandler` selection at line 154, the `X-Powered-By` header at lines 160-161 and the prototype swap at lines 163-172; method registration at lines 471-482; the `app.listen` wrapper that registers a trailing callback on `error` as well at lines 597-606; and `logerror`'s suppression under `env === 'test'` at lines 615-618.
- `node_modules/express/lib/express.js` — `createApplication` at line 36 and the `finalhandler` import at line 16.
- `node_modules/finalhandler/index.js` — version 2.1.1: the rejection message at line 107, the environment fallback at lines 68-69, and the `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` headers at lines 267-268.
- `node_modules/express/package.json` — version `5.3.0`, `engines.node >= 18`, and the 27 direct dependencies that expand to 68 installed packages; `router@2.3.0` and `once@1.4.0` are the other packages exercised on the published paths.

**Runtime measurements supporting this section.** Taken on the unmodified checkout with Node.js `v22.23.5`, npm `11.21.3` and `express@5.3.0` installed outside the repository: one 41-byte stdout line on startup and nothing on stderr; `GET /` returning `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n`; `GET /good-evening` returning `200`, `Content-Length: 13`, body `Good evening\n`; `HEAD` returning `200` without a body; `OPTIONS` returning `200` with `Allow: GET, HEAD` and a 9-byte body; `POST /good-evening` returning `404`; `/good-evening/` and `/GOOD-EVENING` returning `200`; `GET /nope` returning `404` with a 143-byte `text/html` page; and a second instance on a held port exiting `1` with the `EADDRINUSE` diagnostic and no readiness line.

**Published sections cross-referenced by this section.**

- Sections 1.2.1 and 1.2.2 — delivered file inventory, the predecessor state, the inbound integration surface and the four capabilities restated here.
- Sections 2.1 and 2.2 — features `F-001` to `F-006` and requirements `F-001-RQ-001` to `F-006-RQ-003`.
- Sections 2.3 and 2.4 — feature dependencies, integration points, the duplicated response idiom, assumptions `A-001` to `A-006`, constraints `C-001` to `C-010` and the four open delivery decisions.
- Sections 3.2, 3.4 and 3.5 — the Express 5.3.0 framework surface in use, the install-time-only registry integration, and the absence of any data store or cache.
- Sections 4.1, 4.3 and 4.4 — processes `P-1` to `P-7`, steps `S-1` to `S-9`, decisions `D-1` to `D-10`, error states `E-1` to `E-14`, recovery procedures `R-1` to `R-4`, state inventory, and the diagrams `4.4.1-A` to `4.4.5-B` that Section 5.2 refines at component granularity.

**Web sources.**

- [web] RFC 9110, "HTTP Semantics" (STD 97, June 2022) — the semantics of the HTTP version the listener speaks.
- [web] RFC 9112, "HTTP/1.1" (STD 99, June 2022; updated by RFC 9931, March 2026) — message syntax and connection management, the layer Node.js's parser implements.
- [web] RFC 9111, "HTTP Caching" (STD 98, June 2022) — the cache-directive semantics against which the absence of cache headers in Section 5.3.4 is described.

No other external source was consulted. Every behavioural claim in this section derives from the four source files, the three delivery documents, the installed Express tree, Git metadata, or a command run on the host.


# 6. SYSTEM COMPONENTS DESIGN

## 6.1 Core Services Architecture

### 6.1.1 Applicability Determination

**Core Services Architecture is not applicable for this system.**

The system is one deployable unit: a single Node.js process executing one 24-line module, `server.js`, that owns one listening socket and answers two paths with constant replies. It has no microservices, no distributed architecture and no distinct independently deployable service components. The architecture this section's name normally describes — a set of cooperating network services that discover one another, balance traffic across replicas and protect each other with breakers and retries — has no subject in this repository, because no second unit exists to cooperate with.

| Test for a core services architecture | As built | Determination | Evidence |
|---|---|---|---|
| More than one deployable unit | One process, one listener, one composition root | Absent | `server.js:20`; a second instance exits `1` with `EADDRINUSE` |
| Components separated by a network boundary | Every component is an in-process call in one event loop | Absent | `server.js:6-18`; interaction diagram §5.2.9 |
| Inter-service traffic in either direction | No outbound call of any kind; `server.js:1` is the only import | Absent | `server.js:1-24`; §3.4; §5.1.3.2 |
| Independent scaling of components | The whole process scales as one, and cannot scale out | Absent | §5.2.2; `C-006` |
| Redundant instances for failover | Not attainable: literal port and literal loopback bind | Absent | `server.js:3-4`; `E-1`; §5.4.6 |

The absence is a property of the contract rather than an omission. The system publishes two constant replies on one fixed address, so its only architectural work is dispatch (`F-001`, `F-002`), rejection of everything else (`F-003`), the bind (`F-004`), the readiness signal (`F-005`) and the dependency that supplies dispatch (`F-006`). `README.md:2` fixes the role — "test project for backprop integration. Do not touch!" — so any added service, replica or broker would be a departure from the fixture's purpose rather than a strengthening of it (`C-001`, §5.1.1.1).

Two consequences shape the rest of this section. First, the mechanisms are **absent, not unknown**: each was searched for and none exists, so the sub-sections below state what occupies each mechanism's place rather than describing capability that is not there. Second, the absences are **load-bearing**: the system's real guarantees come from them — no egress means third-party availability cannot affect a reply, statelessness makes restart safe, and fail-fast startup keeps a failed bind from masquerading as readiness (`C-008`).

| Required area | What exists in its place | Sub-section |
|---|---|---|
| Service components | One service composed of seven in-process parts, `CMP-1` to `CMP-7` | §6.1.2 |
| Scalability design | Vertical capacity on one host only; literal port and loopback bind block scale-out | §6.1.3 |
| Resilience patterns | Fail-fast startup, bind-gated readiness, stateless manual restart; no redundancy, failover or degradation policy | §6.1.4 |
| Required diagrams | Three diagrams recording the single-service topology and the blocked scaling and resilience paths | §6.1.5 |


### 6.1.2 Service Components

"Service" in this system means the whole process. Its parts are the seven components `CMP-1` to `CMP-7` enumerated in §5.1.2.1, joined by in-process function calls rather than network calls. Each of the six requested service-component concerns is answered below with what exists, at what scope, and on what evidence.

#### 6.1.2.1 Service Boundaries and Responsibilities

| Service | Deployment unit | Responsibility | Evidence |
|---|---|---|---|
| The only service | One Node.js process, started in the foreground by `node server.js` | Bind `127.0.0.1:3000`, route two `GET` paths to constant replies, reject every other path and method, announce readiness once | `server.js:1-24`; §5.1.2.1 |

The service's parts, with the boundary each one touches:

| Component | Responsibility as a service part | Boundary it crosses | Evidence |
|---|---|---|---|
| `CMP-1` HTTP listener | Accepts TCP connections on the one socket, parses HTTP/1.1, serialises responses, owns the bind outcome | Host and kernel, `B-2` | `server.js:20`; §5.2.2 |
| `CMP-2` Application and router | Front controller: matches method and path, synthesises `HEAD` and `OPTIONS`, injects `X-Powered-By`, forwards unmatched requests | In-process only, `B-4` | `server.js:6, 8, 14`; §5.2.3 |
| `CMP-3` Route handlers | Writes the two replies — status `200`, `Content-Type: text/plain`, a string literal | In-process only | `server.js:8-18`; §5.2.4 |
| `CMP-4` Default rejection handler | Produces the framework `404` with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` | In-process only | §5.2.5; `F-003` |
| `CMP-5` Readiness notifier | Emits the 41-byte readiness line when and only when the bind succeeded | Process stdout, to the operator or harness | `server.js:22-24`; §5.2.6 |
| `CMP-6` Package bootstrap surface | Resolves `express ^5.0.0` into `node_modules/` so `server.js:1` is satisfiable | Install time only | `package.json:11-13`; §5.2.7 |

`CMP-7` (delivery documentation) executes nothing and participates in no runtime boundary; it is recorded in §5.2.8 for change control only.

**Where the service's edge is.** The boundary of the service is the loopback interface. The caller side (`B-1`) reaches it by exactly two channels: HTTP/1.1 over `127.0.0.1:3000`, and the process's stdout for the readiness line. Nothing else crosses — no egress connection, no shared file contract, no message channel and no datastore connection (§5.1.1.3, §5.1.3.4). Inside the process, the seam between `CMP-2` and `CMP-3` is a single synchronous function call: the router invokes the matched handler and receives no return value, because the handler has already completed the response (`server.js:9-11, 15-17`).

**No decomposition exists on any branch.** `main` at commit `edfc6e8` carries a ninth file, `userService.js`: a CommonJS module exporting `getUser(id)`, which returns the literal `{ id, name: "QA Test User", status: "active" }`. It is not imported by `main`'s own `server.js`, opens no socket, and is absent from the documented branch `abk-8313-qa`. It is an in-process module, not a service component: it has no process, no port and no protocol, and no code path calls it.

#### 6.1.2.2 Inter-Service Communication Patterns

| Path | Pattern | Protocol and format | Evidence |
|---|---|---|---|
| Caller to service | Synchronous request-response, with keep-alive connection reuse | HTTP/1.1 and HTTP/1.0 over TCP on `127.0.0.1:3000`; `text/plain` replies, `text/html` for `404` | `server.js:20`; §5.1.3.2 |
| Service to operator | One-shot fire-and-forget announcement per process lifetime | 41-byte plain-text line on stdout | `server.js:22-24`; `F-005` |
| Inside the service | Direct function call with no middleware chain traversal | In-process, two registered layers | `server.js:8, 14`; §5.2.3 |
| Service to any other service | **Does not exist** | — | `server.js:1-24`; §3.4 |

The system is a callee only. It never initiates a connection, so there is no client-side communication pattern to describe: no HTTP client, no SDK, no message broker, no queue or topic, no webhook, no event bus, no gRPC and no GraphQL surface exists anywhere in the branch (§5.1.3.2). Every request is answered synchronously within the same tick as its dispatch, and neither handler reads the request, so the communication is one-directional in information terms: bytes arrive, a fixed literal leaves.

No contract artefact exists either — no schema, no OpenAPI document, no versioned URL, no content negotiation. The published contract is the two literals in `server.js:11` and `server.js:17`; its version is the source commit.

| Prerequisite for any service-to-service call | Present |
|---|---|
| Outbound client or SDK | No — `server.js:1` is the only import and it is `express` |
| Reachable address | No — host and port are literals (`server.js:3-4`), and no environment read exists in project code |
| Serialization or message contract | No — replies are string literals; no schema is tracked |
| Retry, timeout or breaker policy | No — see §6.1.2.5 and §6.1.2.6 |

#### 6.1.2.3 Service Discovery Mechanisms

| Discovery mechanism | Present | What stands in its place | Evidence |
|---|---|---|---|
| Service registry (Consul, etcd, Eureka) | No | Coordinates compiled into the module | `server.js:3-4` |
| DNS resolution of a service name | No | Caller addresses `127.0.0.1` by literal | `server.js:3` |
| Container orchestrator or service mesh | No | No container, manifest or mesh definition is tracked | §3.6.3 |
| Environment variable or CLI override | No | `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000` | §3.6.6; `C-002` |
| Startup address announcement | **Yes — the only discovery-adjacent mechanism** | One readiness line interpolated from the same literals passed to the bind | `server.js:22-24`; `F-005` |

The readiness line is the closest thing to discovery in the system, and it works only because the announced address and the bound address are the same two `const` values (`server.js:3-4`). A same-host consumer that reads stdout learns the exact endpoint without a registry, and cannot be told an address the process did not bind (§5.1.4). It is a notification, not a registry: it cannot be queried on demand, it is emitted exactly once because the listener is registered with `once`, it enumerates nothing because only one instance can exist, and it carries no health state after startup (§5.4.1).

#### 6.1.2.4 Load Balancing Strategy

There is none, in any layer.

| Balancing element | Present | Consequence | Evidence |
|---|---|---|---|
| Client-side or DNS-based balancing | No | Every request reaches the single listener | `server.js:20` |
| Reverse proxy (nginx, HAProxy, Envoy) | No | No proxy definition or dependency is tracked | §3.6.3 |
| Node.js cluster or worker threads | No | One event loop serves all connections | `server.js:1-24` |
| `SO_REUSEPORT` or socket sharing | No | A second instance fails with `EADDRINUSE` and exits `1` | `E-1`, verified |
| Kernel accept queue | Yes — runtime default backlog 511 | Admission buffering, not distribution | §5.4.5 |

The 511-entry accept queue is the only place work waits; it is a queue, not a balancer, and it drains into the one process. Inside that process there is nothing to balance either: matching costs two layer comparisons and each handler is three synchronous writes with no `await`, so work never interleaves mid-request and 50 concurrent requests all returned `200` (verified, §5.2.4).

Adding a balancer would require four things the branch does not have: a configurable port to run two instances on one host, a widened bind so a second host could be reached, a second instance at all, and a probe that reflects process health. The last is the binding obstacle — the only probe targets are the two published paths, and each returns the same literal `200` whether the process is healthy or misconfigured, so no external balancer could distinguish them (§5.4.1).

#### 6.1.2.5 Circuit Breaker Patterns

| Breaker element | Present | Rationale | Evidence |
|---|---|---|---|
| A protected dependency | No | No outbound call exists to protect | `server.js:1`; §3.4 |
| A failure signal to open on | None producible | No `5xx` path exists; `E-14` is unreachable | §5.4.3.1; §5.1.2.3 |
| Closed, open and half-open states | No | Nothing to trip and nothing to probe | §6.1.2.6 |
| Caller-side breaker | Outside this repository | The consuming harness owns its own failure handling | `A-002` |

A circuit breaker stops a caller from paying repeatedly for a dependency that is failing. This service has no dependency at runtime — `server.js:1` imports only `express`, and no HTTP client, SDK or datastore client appears in `package.json:11-13` — so there is nothing to trip on. There is equally no failure to observe on the server side: each handler is three literal writes with no I/O, no `await` and no external state, which is why `E-14` (an exception inside a handler) is recorded as unreachable in §5.4.3.1 and why no `5xx` can be emitted.

What the system substitutes for a breaker is determinism. A request either matches a route and receives its literal `200`, or is rejected by the runtime (`400`, `408`, `431`) or by the framework (`404`), and after every such rejection both published paths still answer `200` (verified, §5.4.3.1). The one failure a caller can experience is the service being absent: `ECONNREFUSED` while the process is down (`E-12`), which is a client-side concern with no counterpart here, because the repository contains no client.

#### 6.1.2.6 Retry and Fallback Mechanisms

| Failure point | Server-side retry | Fallback | Evidence |
|---|---|---|---|
| Port `3000` already held (`E-1`) | None — process exits `1` | No alternate port, because the port is a literal | `server.js:4, 20` |
| `express` unresolvable (`E-2`) | None — the module loader aborts the process | No vendored copy or alternate resolution path | `server.js:1`; §5.4.3.1 |
| Malformed, oversized or stalled framing (`E-3` to `E-6`) | None | Runtime replies `400`, `431` or `408` and closes the connection | §5.4.3.1 |
| Unmatched path or method (`E-7`, `E-8`) | None | Framework `404`; no catch-all and no static fallback is registered | `server.js:8-18`; `F-003` |
| Idle kept-alive socket (`E-9`) | None | Socket destroyed after about 6.0 s with no response | §5.4.5 |
| `npm ci` against the tracked lockfile (`E-13`) | None | The documented install is `CI=true npm install --no-package-lock` (`R-2`) | `package-lock.json:1-13` |

**Retry is absent because the service initiates nothing.** Startup is fail-fast in both fatal classes: a denied bind (`E-1`) and an unresolvable dependency (`E-2`) each end the process with a stderr diagnostic, empty stdout and exit `1`, so a failed instance cannot report itself ready (§5.4.3.1). Recovery is a manual procedure, not a mechanism — `R-1` frees the port, `R-2` installs the dependency, `R-3` relaunches and awaits the readiness line — and no supervisor, service unit or restart policy exists in the repository to perform any of them automatically (§5.4.3.3).

**Fallback is absent by design.** No catch-all route, no `app.use` terminator, no static root and no maintenance reply is registered, so an unmatched request reaches the framework's default `404`; that rejection is the requirement `F-003` rather than a gap in it, and a fallback reply would break the published contract (§5.1.2.3, `CMP-4`).

Two properties are worth recording for anyone calling this service. Retrying is harmless: the handlers hold no state and read no request data, so a repeated request yields the same literal and has no side effect — no idempotency key or deduplication is needed or present (`server.js:8-18`). And startup needs no retry loop on the caller's side, because the readiness line is emitted only after the bind succeeds, making "wait for the line, then send" a complete sequencing rule (`F-005`, §5.4.1).


### 6.1.3 Scalability Design

The system has no scaling design. It does have quantified constraints, and those constraints determine both the ceiling on capacity and the work any future fan-out would require; both are recorded below, together with the observation that no activity target exists against which scaling would be measured (`C-010`, §5.4.5).

#### 6.1.3.1 Horizontal and Vertical Scaling Approach

| Direction | Available | Blocking constraint | Evidence |
|---|---|---|---|
| Horizontal, same host | No | Port `3000` is a literal, so a second process exits `1` with `EADDRINUSE` | `server.js:4, 20`; `E-1`, verified |
| Horizontal, second host | No | The bind is the literal `127.0.0.1`; nothing outside loopback can reach it, and no proxy is tracked | `server.js:3`; §3.6.3 |
| Vertical | Yes — the only lever | No code limit on host size, but per-request work is three literal writes, so a larger host does not shorten a reply | `server.js:9-11`; §5.2.4 |
| Concurrency inside the process | Yes | One event loop; handlers are synchronous with no `await`, so requests never interleave mid-reply | §5.1.1.1; 50 concurrent requests all `200`, verified |

Two facts pull in opposite directions and both matter. The design property that normally obstructs horizontal scaling — session affinity, a local write, a sticky cache — is already absent: the service holds no state across requests and writes nothing (§5.1.1.1, §5.1.3.4). That removes one obstacle and implements nothing: there is no cluster module, no `SO_REUSEPORT`, no supervisor, no reverse proxy and no orchestrator in the branch, so the fan-out that statelessness would permit has no mechanism behind it. Meanwhile the real ceiling is not application work at all: dispatch costs two layer comparisons and a reply closes in the same tick, so throughput is set by the single listener and its accept queue.

| Concurrency parameter | Value | Origin | Evidence |
|---|---|---|---|
| Listen backlog | 511 pending connections | Node and OS default | §5.4.5 |
| Keep-alive advertised timeout | `Keep-Alive: timeout=5` | Node HTTP server default | §5.1.3.1 |
| Idle kept-alive socket teardown | about 6.0 s, socket destroyed | Node HTTP server default | `E-9`; §5.4.5 |
| Stalled request headers | `408` at about 88.6 s, connection closed | Node header timer default | `E-5`; §5.4.3.1 |
| Oversized header block | `431`; a roughly 20 KB block was rejected in verification | Node parser limit | `E-4`; §5.4.3.1 |

None of these figures is configured by the repository. They are the runtime's defaults, observed during verification, and they are the complete inventory of the system's capacity controls.

#### 6.1.3.2 Auto-Scaling Triggers and Rules

No auto-scaling rule can be expressed from this repository, because every input such a rule requires is absent.

| Auto-scaling prerequisite | Present | Evidence |
|---|---|---|
| A metric or counter to trigger on | No — no metric endpoint, exporter or agent exists | §5.4.1 |
| A controller that can add instances | No — no container, orchestrator, autoscaling group or infrastructure definition is tracked | §3.6.3 |
| A unit that can be replicated | No — a second replica cannot bind port `3000` on the same host | `E-1`; §5.2.2 |
| A health signal a controller could trust | No — the only probe targets return the same literal `200` regardless of process state | §5.4.1 |
| A pipeline that could deploy the new instance | No — no CI or CD definition is tracked | §3.6.4 |

The signals the system does emit are three, and none is collected by anything inside the repository: the one-shot readiness line on stdout, the process exit status on the two fatal paths, and the HTTP replies themselves (§5.4.1). A controller could therefore only be configured outside this repository, against an HTTP probe of `/` or `/good-evening` — and even then its scale-out action would fail at the bind, and its scale-in decision would rest on a signal that cannot distinguish a healthy process from one serving the wrong body. The one delivery decision that touches this area is recorded as open: how the server is started and supervised (`blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md`, open decisions).

#### 6.1.3.3 Resource Allocation Strategy

| Resource | Allocation as built | Evidence |
|---|---|---|
| Processes | One per host; no cluster, no worker threads, no child process | `server.js:1-24` |
| Sockets and ports | One listener on one literal port | `server.js:4, 20` |
| CPU per request | Three synchronous writes, no I/O and no `await`; response completes in the same tick | `server.js:9-11, 15-17` |
| Memory per request | No request body is parsed or buffered, because no body parser is mounted; oversized header blocks are rejected `431` | §5.2.3; `E-4` |
| Durable storage | None — no file, object store, database or cache is written or read | §5.1.3.4 |
| Host sizing declaration | None — `package.json` declares no `engines`; the only floor is Express's own `node >= 18` | `package.json:1-14`; §3.6.1 |

Allocation is therefore whatever the host provides, and the process's footprint is effectively constant: it allocates nothing per request beyond the literal, writes no file, and its stdout stays at one line across 60+ requests and after 50 concurrent ones (§5.4.5). There is no resource limit, request quota, concurrency cap or memory budget to tune, because no configuration surface of any kind exists — the only two values the module fixes are the bind coordinates (`server.js:3-4`).

#### 6.1.3.4 Performance Optimization Techniques

| Technique | Present | Effect | Evidence |
|---|---|---|---|
| No middleware chain | Yes — two route registrations, no `app.use` | Dispatch costs two layer comparisons | §5.2.3 |
| Constant literal replies | Yes | No serialization, template rendering or I/O per request | `server.js:11, 17` |
| Raw `res.end` writes instead of Express helpers | Yes | The runtime computes `Content-Length`; no `ETag` is generated, and the installed `etag` and `fresh` packages stay idle | §5.2.4 |
| Connection reuse | Yes — runtime default `Keep-Alive: timeout=5` | Three sequential requests on one socket were verified | §5.1.3.1 |
| Response caching headers | No — no `ETag`, `Cache-Control` or `Last-Modified` is emitted | Every reply carries its full body | §5.1.3.4 |
| Compression | No compression middleware is mounted | Bodies are 14 and 13 bytes; the saving would be nil | §5.2.3 |
| Clustering or worker threads | No | Single event loop serves every connection | §5.2.2 |
| HTTP/2 or multiplexing | No — the framework's `node:http` listener speaks HTTP/1.1 | Concurrency per socket is limited to keep-alive reuse | §5.1.3.2 |

These are properties of a small program rather than optimizations toward a measured goal. No latency or throughput target exists in the repository, and no benchmark, load script or measurement harness is tracked (§5.4.5, `C-010`), so the envelope is described rather than claimed: the listener, not the application, sets the ceiling.

#### 6.1.3.5 Capacity Planning Guidelines

| Planning input | Value available | Basis |
|---|---|---|
| Instances per host | 1 — a hard ceiling, not a target | Literal port; `E-1` |
| Hosts that can reach the service | 1, the loopback interface | `server.js:3` |
| Admission queue | 511 pending connections | §5.4.5 |
| Connection time budgets | `Keep-Alive: timeout=5` advertised; teardown about 6.0 s; `408` about 88.6 s | `E-9`, `E-5` |
| Load carried without error | 50 concurrent requests, all `200` | §5.2.4 |
| Throughput or latency target | None recorded | `C-010`; §5.4.5 |

Guidance follows directly from those values, and its central point is that capacity here is a **code change, not a configuration change**: no environment variable, flag or file alters the coordinates (`PORT` and `HOST` had no effect, §3.6.6), so adding capacity means editing `server.js:3-4` and adding the surrounding machinery. Sizing a deployment today reduces to giving one host enough of everything to run one Node.js process, because nothing else is possible.

| Prerequisite for one additional unit of capacity | Status in this branch |
|---|---|
| Configurable port, so a second process can coexist on a host | Absent — port is a `const` (`server.js:4`) |
| Widened bind, so a second host could be addressed | Absent — host is a `const` (`server.js:3`) |
| Supervisor or cluster, to run and restart more than one process | Absent — §3.6.6 |
| Load balancer in front of the instances | Absent — §6.1.2.4 |
| Health probe that reflects process state | Absent — both published paths return the same literal `200` (§5.4.1) |


### 6.1.4 Resilience Patterns

Resilience in this system rests on three properties rather than on mechanisms: statelessness makes a restart safe, fail-fast startup keeps a failed process from reporting success, and the runtime and framework own every request-time failure. Nothing restarts, retries, replicates or fails over. Error classes `E-1` to `E-14` and recovery procedures `R-1` to `R-4` below are those enumerated in §4.1 and detailed in §5.4.3.

#### 6.1.4.1 Fault Tolerance Mechanisms

| Failure class | Mechanism | Outcome | Evidence |
|---|---|---|---|
| `E-1` port `3000` held | None in project code; readiness listener never fires | stderr `EADDRINUSE`, exit `1`, stdout empty | §5.4.3.1 |
| `E-2` `express` unresolvable | Node.js module loader aborts the process | stderr `Cannot find module 'express'`, exit `1` | §5.4.3.1 |
| `E-3` to `E-6` malformed, oversized or stalled framing | Node.js HTTP parser and timers | `400`, `431` or `408` with `Connection: close`; process healthy | §5.4.3.1 |
| `E-7`, `E-8` unpublished path or method | Framework router and `finalhandler` | `404` with framework security headers; process healthy | §5.2.5; `F-003` |
| `E-9` idle kept-alive socket | Runtime idle timer | Socket destroyed after about 6.0 s, no response | §5.4.5 |
| `E-10` non-loopback source | OS kernel | Connection refused before the process is involved | §5.1.1.3 |
| `E-11` operator terminates the process | None | In-flight responses cut, port released, no drain | §5.4.6 |
| `E-12` caller connects while the service is down | Caller's TCP stack | `ECONNREFUSED` at the caller | §5.4.1 |

**The one designed fault-tolerance decision** is the readiness gate. The announcement hangs off `server.once('listening', …)` (`server.js:22-24`) rather than off an `app.listen` callback, because Express wraps a trailing callback with `once()` and registers it on the server's `error` event as well (`node_modules/express/lib/application.js:597-606`). With the callback form a denied bind would print a readiness line; as built, a denied bind prints nothing and exits `1` (`C-008`, `D-8`, `AD-7`). That single gate is what makes "no line" a reliable negative signal and "line present" a reliable positive one (§5.4.1).

Everything else a resilience design would normally supply is missing, and each absence has an operational consequence:

| Mechanism | Present | Consequence |
|---|---|---|
| Supervisor, restart policy or service unit | No | A crashed or terminated process stays down until a person relaunches it (`C-006`, `R-3`) |
| Health or liveness endpoint distinct from the two replies | No | A running-but-wrong process is indistinguishable from a healthy one by any in-repository signal (§5.4.1) |
| Signal handler and connection drain | No — no `SIGTERM`, `SIGINT` or `server.close` | In-flight responses are cut on termination (`E-11`) |
| Retry or restart loop | No | §6.1.2.6 |
| Redundant instance or failover target | No | §6.1.4.4 |
| Store backup or replication | Not applicable | Nothing is persisted (§6.1.4.3) |

#### 6.1.4.2 Disaster Recovery Procedures

| Disaster-recovery concern | Position | Evidence |
|---|---|---|
| Recovery point objective | Not applicable — nothing is persisted; both replies are string literals | `server.js:11, 17`; §3.5 |
| Recovery time objective | Not recorded; the interval equals the operator's reaction time | §5.4.6; `C-010` |
| Backup and restore | Not applicable — no store, no file written, no session state | §5.1.3.4 |
| Artefact recovery | The tracked source tree in version control; `node_modules/` regenerated by the documented install | `package.json:11-13`; `R-2` |
| Crash or termination recovery | Manual relaunch (`R-3`), then await the readiness line | `E-11`; §5.4.3.3 |
| Port conflict recovery | `R-1` — stop the process holding the port, relaunch | §5.4.3.3 |
| Dependency recovery | `R-2` — `CI=true npm install --no-package-lock`, then relaunch | §5.4.3.3 |
| Graceful shutdown and drain | Absent — no signal handler and no `server.close` | `E-11` |
| Post-recovery verification | Probe both published paths and assert status, media type and body | `F-001-RQ-001`, `F-002-RQ-001` |

The complete recovery procedure is therefore five operator steps, all verified in §3.6.5:

1. Confirm that `127.0.0.1:3000` is free; if not, apply `R-1`.
2. Confirm that `node_modules/` is present; if not, apply `R-2` (never `npm ci`, which fails `EUSAGE` against the tracked lockfile).
3. Run `node server.js` in the foreground.
4. Wait for the 41-byte readiness line on stdout; its absence, with exit `1`, identifies `E-1` or `E-2`.
5. Assert both replies: `200`, `text/plain`, `Hello, World!\n` on `/` and `Good evening\n` on `/good-evening`.

Recovery restores behaviour but not an exact dependency version. The tracked lockfile records only the root package (`package-lock.json:1-13`), so `npm install --no-package-lock` resolves the newest 5.x each time and the installed tree can differ between recoveries of the same manifest (`F-006-RQ-003`, `E-13`).

#### 6.1.4.3 Data Redundancy Approach

| Data category | Redundancy approach | Evidence |
|---|---|---|
| Reply content | None needed — both bodies are string literals in the module, identical in every instance | `server.js:11, 17` |
| Request data | Not retained beyond the response, so nothing exists to replicate | §5.1.1.1 |
| Session, cookie or cache state | No session store, cookie parser or cache is mounted | §5.1.3.4 |
| Configuration | Compiled-in literals: no configuration artefact to replicate, and none to drift | `server.js:3-4`; `C-002` |
| Route table | Rebuilt from source at every start, so it cannot diverge between instances | `server.js:8, 14` |
| Source artefacts | Version control, with one configured remote (`origin`) | §3.6.1 |
| Dependency artefacts | Regenerable and not tracked; `node_modules/` is produced at install time | `package.json:11-13` |

Because no reply derives from stored state, there is no data-loss mode on restart and no replication lag to bound: a restart loses only the responses in flight at that moment (`E-11`). The only recoverable artefact is the source tree, and its recovery is a version-control operation plus one install. This is what makes a fail-fast process acceptable here — the cost of an unclean stop is bounded by the responses it was writing.

#### 6.1.4.4 Failover Configurations

| Failover element | Present | Reason | Evidence |
|---|---|---|---|
| Second instance on the same host | No | Port `3000` is a literal; `EADDRINUSE` on start | `E-1` |
| Instance on another host | No | Bind is `127.0.0.1`; unreachable from outside loopback | `server.js:3` |
| Standby or active-active pair | No | No second unit can be brought up while the first holds the port | §5.2.2 |
| Load balancer with health checks | No | No balancer, and no probe target reflects process health | §6.1.2.4 |
| DNS or virtual-address failover | No | No DNS name exists; the address is a loopback literal | `server.js:3` |
| Restart supervision | No | No supervisor, service unit or container definition is tracked | §3.6.6 |
| Graceful drain on switchover | No | No signal handler and no `server.close` | `server.js:1-24` |

Failover therefore reduces to a manual restart, which the stateless design makes safe: the only preconditions are a free port and a present `node_modules/`, and there is no state to restore (§5.4.6). The corollary is that availability is exactly the operator's reaction time — the only availability statement the repository supports, since it records no availability target (`C-010`, §5.4.5). There is also no partial-failure case to design for: with one instance there is no split brain, no quorum and no reconciliation.

#### 6.1.4.5 Service Degradation Policies

| Policy | Present | Observable effect of the absence | Evidence |
|---|---|---|---|
| Rate limiting or throttling | No | No `429` can be emitted; the only statuses reachable are `200`, `400`, `404`, `408`, `431` | §5.4.3.1 |
| Load shedding | No | The kernel accept queue of 511 is the only buffer | §5.4.5 |
| Maintenance mode or `503` | No | A stopped process yields `ECONNREFUSED` at the caller, not a status | `E-12` |
| Fallback content or catch-all reply | No | Unmatched requests get the framework `404` | `server.js:8-18`; `F-003` |
| Timeouts of the project's own | No | Only runtime defaults: `408` at about 88.6 s, idle teardown about 6.0 s | §5.4.5 |
| Circuit breaking | No | §6.1.2.5 |
| Graceful drain on shutdown | No | In-flight responses cut on termination | `E-11` |

There is no degradation policy because there is no interior state to degrade from: no cache to serve stale, no dependency to short-circuit, no session to preserve, and no partial answer to give. When the service cannot serve, it cannot serve at all — the connection is refused or the process is absent — and it never returns a `5xx`, because the only code path that could raise one (`E-14`) is unreachable in three literal writes with no I/O (`server.js:9-11, 15-17`).

Degradation is also invisible from inside the system. The readiness line is written once at startup and nothing is logged per request, so a caller can distinguish overload from absence only by observing a refused connection or latency (§5.4.1, §5.4.2). For the fixture's declared purpose this is sufficient: the integration harness either receives the expected literal or it does not, and it owns any decision about what to do next (`A-002`).


### 6.1.5 Required Diagrams

The three diagrams below are the ones this section requires. Because the system has no distributed architecture, each records what exists **and** which counterfactual paths are blocked; the reading notes identify which nodes are real and which are paths the code prevents.

#### 6.1.5.1 Service Interaction Diagram

**Diagram 6.1.5-A — Service interaction: the core service has no peers.**

```mermaid
flowchart LR
    subgraph CallerSide["Caller side - boundary B-1"]
        Harness["Integration harness"]
        Operator["Operator or CI"]
    end

    subgraph Host["Host - boundary B-2"]
        subgraph Service["Core service - one process, one deployable unit"]
            Entry["Composition root<br/>server.js:1-24"]
            Listener["CMP-1 listener<br/>127.0.0.1:3000"]
            App["CMP-2 Express application"]
            Handlers["CMP-3 route handlers<br/>/ and /good-evening"]
            Reject["CMP-4 finalhandler 404"]
            Ready["CMP-5 readiness notifier"]
        end
    end

    Registry["Public npm registry"]
    NoEgress["No outbound path<br/>no client, store or queue"]

    Operator -->|"launch node server.js"| Entry
    Harness -->|"HTTP/1.1 request over loopback"| Listener
    Entry -->|"express, two registrations"| App
    Entry -->|"app.listen"| Listener
    Listener -->|"request event"| App
    App -->|"matched path"| Handlers
    App -->|"no layer matched"| Reject
    Handlers -->|"200 text/plain, 14 or 13 bytes"| Listener
    Reject -->|"404 text/html"| Listener
    Listener -->|"listening event"| Ready
    Ready -->|"one readiness line on stdout"| Operator
    Registry -.->|"express 5.3.0 at install time only"| Entry
    App -.->|"no egress edge exists"| NoEgress
```

Reading notes. The whole diagram is inside one host and one process: every arrow between `CMP-1` and `CMP-4` is an in-process call, not a network hop, which is why no load balancing, discovery or breaker path appears between them (§6.1.2). Exactly two channels cross the service edge: the inbound HTTP/1.1 request on loopback (`server.js:3, 20`) and the single readiness line on stdout (`server.js:22-24`). The dashed edge to the npm registry is install-time only, and the dashed edge to "No outbound path" records a structural fact rather than a component — nothing in `server.js:1-24` opens a connection, so the service has no peer to communicate with, discover or fail over to (§5.1.3.2).

#### 6.1.5.2 Scalability Architecture Diagram

**Diagram 6.1.5-B — Scalability architecture: one process, vertical only, two blocked fan-out paths.**

```mermaid
flowchart TB
    Caller["Caller on loopback"]
    Backlog["Kernel accept queue<br/>listen backlog 511"]
    Proc["Single Node.js process<br/>one event loop, synchronous handlers"]
    Vert["Vertical scaling<br/>larger host, the only lever"]
    PortLit["Port 3000 is a literal<br/>server.js:4"]
    BindLit["Bind 127.0.0.1 is a literal<br/>server.js:3"]

    subgraph Blocked["Horizontal fan-out - blocked or absent"]
        SameHost["Second process on the same host<br/>EADDRINUSE, exit 1"]
        OtherHost["Process on a second host<br/>loopback-unreachable"]
        NoCtrl["Absent mechanisms: cluster,<br/>SO_REUSEPORT, proxy, orchestrator, autoscaler"]
    end

    Caller -->|"TCP connect"| Backlog
    Backlog --> Proc
    Proc --> Vert
    PortLit -->|"causes"| SameHost
    BindLit -->|"causes"| OtherHost
    SameHost -.->|"also needs a supervisor or cluster"| NoCtrl
    OtherHost -.->|"also needs a proxy or orchestrator"| NoCtrl
```

Reading notes. The solid chain from the caller through the accept queue to the single process is the entire observed capacity path, and vertical growth of the host is its only extension (§6.1.3.1). The two dashed nodes inside `Horizontal fan-out` are not components of this system: each is a path the corresponding literal blocks — `server.js:4` prevents a second process on the same host (`E-1`, verified) and `server.js:3` prevents any remote instance from reaching the listener (§3.6.3). The remaining dashed edge names the mechanisms that would have to exist for either path to be viable; none is tracked in the branch, and no auto-scaling rule can be written from repository state because there is no metric, controller, replicable unit or trustworthy health signal (§6.1.3.2).

#### 6.1.5.3 Resilience Pattern Diagram

**Diagram 6.1.5-C — Resilience patterns: two failure families joined only by the bind-gated readiness line.**

```mermaid
flowchart TB
    Launch["Launch: node server.js"]
    Req["Inbound request"]

    subgraph Startup["Startup failures - fatal and terminal"]
        DepQ{"express resolvable at server.js:1?"}
        BindQ{"127.0.0.1:3000 bindable?"}
        E2["E-2 exit 1, no readiness line"]
        E1["E-1 exit 1, no readiness line"]
        Manual["Manual recovery R-1 or R-2, then relaunch"]
    end

    subgraph Serving["Request path - process stays healthy"]
        Gate["Readiness line emitted once, after the bind"]
        FrameQ{"Framing valid and complete?"}
        ParserOut["400, 431 or 408, connection closed"]
        MatchQ{"Does a route layer match?"}
        Out404["404 from finalhandler"]
        Out200["200 literal reply"]
        CallerActs["Caller corrects or re-sends, R-4<br/>no server-side retry"]
    end

    Healthy["Process healthy, stdout still one line"]
    Term["E-11 crash or termination<br/>in-flight replies cut, no drain"]
    Restart["Manual relaunch R-3<br/>port free and node_modules present"]

    Launch --> DepQ
    DepQ -->|"no"| E2
    DepQ -->|"yes"| BindQ
    BindQ -->|"no"| E1
    BindQ -->|"yes"| Gate
    E2 --> Manual
    E1 --> Manual
    Manual --> Restart
    Req --> FrameQ
    FrameQ -->|"no"| ParserOut
    FrameQ -->|"yes"| MatchQ
    MatchQ -->|"no"| Out404
    MatchQ -->|"yes"| Out200
    ParserOut --> CallerActs
    Out404 --> CallerActs
    Out200 --> Healthy
    Healthy --> Term
    Term --> Restart
```

Reading notes. The two families behave oppositely and that contrast is the system's resilience posture. Every node in the request family returns to a healthy process: a `400`, `431`, `408` or `404` leaves both published paths answering `200` and stdout at one line (verified, §5.4.3.1), which is why no retry, breaker or dead-letter path appears anywhere in the diagram. The startup family is terminal by construction: both fatal nodes exit `1` with empty stdout, and the only edge leaving them is a human action (`R-1` or `R-2`, §5.4.3.3). The single edge that joins the families is `BindQ` to `Gate` — readiness is emitted only after the kernel grants the bind, and only from `server.once('listening', …)` (`server.js:22-24`), which is the one deliberate fault-tolerance decision in the branch (`C-008`, `AD-7`). The final edge from `Term` to `Restart` is the whole of the failover story: there is no supervisor, no second instance and no standby, so recovery is a manual relaunch that succeeds precisely because the system is stateless (§6.1.4.4).


### 6.1.6 References

**Repository files cited as evidence.**

- `server.js` — the whole runtime surface: the single `express` import (line 1), the `hostname` and `port` literals (lines 3-4), the two `app.get` registrations and their literal replies (lines 8-18), the `app.listen` bind that retains the server handle (line 20), and the one-shot `listening` readiness listener (lines 22-24).
- `package.json` — package identity, the absence of `engines` and `start` entries, the deliberately failing `test` script, and the single declared dependency `express ^5.0.0` (lines 11-13).
- `package-lock.json` — `lockfileVersion` 3 with only the root package entry, establishing that no `express` version is pinned and that `npm ci` fails (`E-13`).
- `README.md` — project name `hao-backprop-test` and the "test project for backprop integration. Do not touch!" instruction that fixes change-control boundary `C-001`.
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — delivery status and the open decision on how the server is started and supervised.
- `blitzy/documentation/` — holds the three delivery records (Project Guide, Value Report, Technical Specifications for the pre-Express revision); component `CMP-7` in §5.2.8 records that they execute nothing and that `server.js` and `package.json` govern where they disagree.
- Repository root — confirmed by directory listing and `git ls-files` to hold four tracked files plus the `blitzy/` folder, with no container, orchestrator, reverse proxy, CI, infrastructure or configuration file of any kind.

**Version-control evidence.**

- Branch `abk-8313-qa` at `efe3107` — the documented state and the subject of every statement in this section.
- Branch `main` at `edfc6e8` — carries `userService.js`, a nine-line CommonJS module exporting `getUser(id)`; not imported by `main`'s `server.js`, and absent from `abk-8313-qa` (§6.1.2.1).
- `origin/Fllow-branch` at `9a12e26` — the predecessor state, a 14-line `node:http` server answering every path and method, which establishes that the two `200` reply paths and the loopback coordinates predate the Express change.

**Published sections cross-referenced by this section.**

- Section 2.4 (Implementation Considerations) — constraints `C-001`, `C-002`, `C-006`, `C-008`, `C-010` and assumption `A-002`.
- Section 3.4 (Third-Party Services) — no runtime egress; the npm registry is the only install-time endpoint.
- Section 3.5 (Databases & Storage) — no data store, cache, session store or message broker.
- Section 3.6 (Development & Deployment) — toolchain versions, containerisation and CI/CD absences (§3.6.3, §3.6.4), verified run outcomes (§3.6.5) and the deployment posture (§3.6.6).
- Section 4.1 (System Workflows) — error states `E-1` to `E-14`, recovery procedures `R-1` to `R-4` and decision points `D-1` to `D-10`.
- Section 5.1 (High-Level Architecture) — components `CMP-1` to `CMP-7` (§5.1.2.1), boundaries `B-1` to `B-5` (§5.1.1.3), integration patterns (§5.1.3.2) and external integration points (§5.1.4).
- Section 5.2 (Component Details) — per-component responsibilities and interfaces behind §6.1.2.1, and the component interaction diagram of §5.2.9.
- Section 5.3 (Technical Decisions) — architecture decisions `AD-1` to `AD-7`, in particular `AD-7` (readiness from `server.once('listening')`) behind §6.1.4.1.
- Section 5.4 (Cross-Cutting Concerns) — observability (§5.4.1), logging (§5.4.2), error ownership and recovery (§5.4.3), performance and the absence of SLA targets (§5.4.5) and disaster recovery (§5.4.6), which §6.1.3 and §6.1.4 extend to scaling and resilience.

**Verification evidence supporting statements in this section.**

- Runtime behaviour recorded in Sections 3.6.5, 4.1 and 5.4: second instance exits `1` with `EADDRINUSE`; 50 concurrent requests all `200`; stdout held at one line after 60+ requests; `PORT=4000 HOST=0.0.0.0` had no effect on the bind; malformed, oversized and stalled frames returned `400`, `431` and `408` at about 88.6 s; idle kept-alive sockets were destroyed at about 6.0 s; both published paths still answered `200` after every rejection.
- Exhaustive text sweep of the four tracked code and configuration files for `cluster`, `fork`, `worker`, `SO_REUSEPORT`, `process.env`, `proxy`, `load`, `balanc`, `retry`, `backoff`, `circuit`, `health`, `ready`, `timeout`, `keepAlive`, `SIGTERM`, `SIGINT`, `process.on`, `graceful`, `close`, `replica`, `backup`, `failover`, `scale`, `limit` and `rate` — no match, confirming that every mechanism recorded as absent in §6.1.2 to §6.1.4 is absent from the code rather than merely undocumented.
- No external web source was consulted for this section; every statement rests on the repository and on the verification results recorded in the sections listed above.


## 6.2 Database Design

### 6.2.1 Applicability Determination

**Database Design is not applicable to this system.**

The system has no database, no schema, no migration and no persistent state of any kind. Its entire dataset is compiled into `server.js` as two string literals, and neither handler reads the request, so no value crosses between two requests and nothing outlives the response that carried it. There is consequently no entity to model, no index to design, no partition key to choose, no replica to configure, no backup to schedule and no query to optimise.

The determination is a search result, not an assumption. Six independent tests were applied, and each came back empty.

| Test for a persistent data layer | As built | Determination | Evidence |
|---|---|---|---|
| A schema, DDL or migration artefact | None. No SQL file, ORM schema, entity model, migration directory or seed script exists on any branch | Absent | The complete set of files ever added to the repository is `README.md`, `package.json`, `package-lock.json`, `server.js`, `userService.js` and three `blitzy/documentation/` records |
| A driver, client or ORM in the dependency manifest | `package.json` declares one dependency, `express ^5.0.0`, and the lockfile resolves nothing | Absent | `package.json:11-13`; `package-lock.json:1-13` |
| A connection string, endpoint or store configuration | No host, port, database name, credential, pool size or timeout appears in any tracked file; project code reads no environment variable | Absent | `server.js:1-24`; §2.4.7 `C-002` |
| A data-access statement in project code | The only import is `express` (`server.js:1`); no `fs`, no outbound socket, no client SDK, no query builder | Absent | `server.js:1-24` |
| A value that outlives a request | Neither handler reads `req`; each replies from a constant, so two requests cannot influence one another | Absent | `server.js:8-18`; §3.5.2 |
| A store the process could reach or a path to one | `node_modules/` is absent from the checkout, and the process initiates no connection at any time | Absent | §3.4; §5.1.3.2 |

**The absence is a property of the contract, not an omission in the documentation.** The system exists to publish two constant replies over a loopback listener as an integration fixture, and `README.md:2` fixes that role — "test project for backprop integration. Do not touch!" Preceding sections reach the same finding for the neighbouring concerns: §3.5 records no data store, cache, session store or message broker, and §6.1 records no distributed architecture for those mechanisms to serve. The baseline specification in `blitzy/documentation/Technical Specifications.md` had already settled the question for the pre-Express revision, recording the absence of persistence and of caching as architecture decisions rather than as gaps.

Two consequences shape the rest of this section. First, the mechanisms this section's name normally describes are **absent, not unknown**: each was searched for and none exists, so the sub-sections below state what occupies each mechanism's place, at what scope and on what evidence. Second, the absences are **load-bearing**: with no store, there is no credential to protect, no backup obligation, no consistency model, no retention clock and no data-loss mode on restart. Removing any of them would not be a configuration change — it would add the delivery's second declared dependency, its first outbound connection and its first secret, all three of which the branch's single-dependency, no-egress, no-secret posture currently excludes.

| Required area | What exists in its place | Sub-section |
|---|---|---|
| Schema design | Two response literals and two binding constants — the whole of the system's data | §6.2.2 |
| Data management | No lifecycle: nothing accumulates, so nothing migrates, versions, archives or is cached | §6.2.3 |
| Compliance considerations | No personal data and no request record; one access control, the loopback bind | §6.2.4 |
| Performance optimisation | No query, cache or pool; dispatch, runtime defaults and keep-alive reuse | §6.2.5 |
| Required diagrams | Three diagrams recording an empty schema, a storeless flow and the absent replication topology | §6.2.6 |

| Prerequisite a store would require | Status in this branch | Evidence |
|---|---|---|
| A declared driver or ORM and a reproducible install | Absent — one dependency, an unpinned caret range, and `npm ci` already fails against the tracked lockfile | `package.json:11-13`; `E-13` |
| A configuration path for the endpoint | Absent — host and port are module literals; `PORT` and `HOST` were verified to have no effect | `server.js:3-4`; `C-002` |
| A credential source | Absent — no `.env` file, vault client, secret literal or `process.env` read exists | §5.4.4 |
| An outbound network path | Absent — the npm registry is install-time only and no runtime egress exists | §3.4 |
| A migration step in a delivery path | Absent — no CI, CD, container or orchestrator definition is tracked | §3.6.4 |
| A backup, restore and supervision mechanism | Absent — recovery today is version control plus one install plus a manual relaunch | §5.4.6; `R-2`, `R-3` |

The change-control boundary `C-001` governs the last table: `README.md:2` instructs that the project not be touched, so a datastore here would be a departure from the fixture's stated purpose rather than a strengthening of it, and the four open delivery decisions recorded in §2.4.8 list the items a store would compound before it could be considered.


### 6.2.2 Schema Design

There is no schema. This sub-section records the data structures that do exist — a fixed response tuple and two module constants — and states, for each of the six schema-design areas, what occupies the place a schema would normally fill.

#### 6.2.2.1 Entity Relationships

The system has zero persisted entities and therefore zero relationships. The only structures that hold data are two independent response literals and two binding constants, and no one of them refers to another.

| Structure | Kind and value | Definition site | Lifetime |
|---|---|---|---|
| `'Hello, World!\n'` | String literal, 14 bytes | `server.js:11` | Compiled into the module; identical in every process |
| `'Good evening\n'` | String literal, 13 bytes | `server.js:17` | Compiled into the module; identical in every process |
| `hostname` | `const` string, `'127.0.0.1'` | `server.js:3` | Process lifetime, and the value never changes |
| `port` | `const` integer, `3000` | `server.js:4` | Process lifetime, and the value never changes |
| `app` | Express application object | `server.js:6` | Process lifetime; holds the two route layers |
| `server` | `node:http` server handle returned by `app.listen` | `server.js:20` | Process lifetime; owns the one listening socket |

| Relationship that a schema would express | Present | What stands in its place |
|---|---|---|
| Foreign key between the two replies | No | Each handler owns its own literal; neither reads the other's value |
| Shared parent record | No | The two `app.get` registrations are independent stack entries (`server.js:8`, `server.js:14`) |
| Link from a request to a stored row | No | Neither handler reads `req`, so a request supplies no key of any kind |
| Cardinality between any two structures | No | A repeated request produces the same literal and adds nothing |
| Association between a handler and the listener | Yes, in-process only | Both are module-scope references created at load; a function reference, not a data relationship |

The duplication is deliberate in effect if not in intent: §2.4.2 records that an edit to one reply does not propagate to the other, because the two handlers repeat the same three-statement idiom with different literals. There is no normalisation to preserve and no denormalisation to justify.

One historical artefact is worth recording, since it is the closest the repository has ever come to a data-access layer. Branch `main` at commit `edfc6e8` carries `userService.js`, a nine-line CommonJS module exporting `getUser(id)` which returns the literal object `{ id: id, name: "QA Test User", status: "active" }`. It stores nothing, opens nothing, is not imported by that branch's own `server.js`, and is absent from the documented branch `abk-8313-qa`. It is a pure function over literals, not a repository or entity layer.

#### 6.2.2.2 Data Models and Structures

The system's only data model is the response tuple. Each published path produces the same four-field structure from the same three statements, and the fourth field is computed rather than declared.

| Field | Value as built | Origin |
|---|---|---|
| Status code | `200` | Project code, `res.statusCode = 200` at `server.js:9` and `server.js:15` |
| `Content-Type` | `text/plain` | Project code, `res.setHeader` at `server.js:10` and `server.js:16` |
| Body | `Hello, World!\n` (14 bytes) or `Good evening\n` (13 bytes) | Project code, the string literal passed to `res.end` at `server.js:11` and `server.js:17` |
| `Content-Length` | `14` or `13`, derived from the body | Express, computed from the string handed to `res.end`; §2.4.1 records that editing a literal changes the advertised length automatically rather than silently disagreeing with it |

No other field is written by the project. Every remaining header on the wire comes from a dependency or the runtime: `X-Powered-By: Express` from the framework's default (`§5.4.4`), and `Date`, `Connection` and `Keep-Alive` from the Node.js HTTP server. The complete verified header set is recorded in §3.5.3.

| Constraint on the model | Enforced by | Guarded by anything in the repository |
|---|---|---|
| Status is `200` on both published paths | The literal assignment at `server.js:9`, `server.js:15` | No — `npm test` exits `1` by design and no linter or type check is installed (`C-004`, `C-007`) |
| Media type is `text/plain` | The `setHeader` call at `server.js:10`, `server.js:16` | No |
| Body bytes are exactly the two literals | The literal passed to `res.end` | No |
| `Content-Length` agrees with the body | Express, computed at write time | Yes — the agreement is automatic and cannot drift while the literal is the body |

There is no schema version, no nullability rule, no unique key, no default value, no check constraint and no referential integrity, because there is no object to which any of them could attach. The three project-authored fields are constants: an instance of the model differs from another instance only in which of the two literals it carries.

#### 6.2.2.3 Indexing Strategy

Nothing is indexed, because nothing is stored. One lookup structure exists, and it is rebuilt from source at every start rather than maintained.

| Lookup performed per request | Structure | Cost | Evidence |
|---|---|---|---|
| Route match on method and path | The Express router's stack of two registered layers, scanned in registration order | Two layer comparisons | `server.js:8`, `server.js:14`; §5.2.3 |
| Path equality | Framework path matching with no routing settings set | Default case-insensitive, trailing-slash-tolerant comparison | `C-009`; §2.4.2 |
| Any keyed lookup — primary key, cache key, session identifier | Does not exist; no key, cache or session value is held | Not applicable | `server.js:8-18` |

The route table is loaded from `server.js` when the module is evaluated and is therefore identical in any process started from the same source, so it cannot diverge between instances and needs no reindex operation. The closest thing to a secondary access path anywhere in the system is the caller's knowledge of the two path strings, and that knowledge lives outside the repository (`A-003`).

#### 6.2.2.4 Partitioning Approach

No partitioning scheme exists, and no data volume growth could require one. Per request the process allocates the connection and nothing else, and its resident footprint is fixed at startup, so there is no table, no time series and no tenant key to split (§3.5.4, §6.1.3.3). There is no shard key, no range or hash partition, no partition pruning and no cross-partition query to plan, because there is no query.

The only boundary that separates who can reach the system's data is a network boundary rather than a data one: the listener binds the literal `127.0.0.1` (`server.js:3`), so a non-loopback source is refused by the kernel before the process is involved (`E-10`). That boundary is discussed as an access control in §6.2.4.5 and as a scaling barrier in §6.1.3.1; it is not partitioning.

#### 6.2.2.5 Replication Configuration

There is no replication configuration. One process owns one listening socket, and no second copy of it can exist: a second process on the same host exits `1` with `EADDRINUSE` because port `3000` is a literal (`server.js:4`), and a process on another host could not be reached because the bind is the literal `127.0.0.1` (`server.js:3`). There is no primary, no secondary, no replication log, no change stream, no data to ship and therefore no replication lag to bound.

What the system has instead is **convergence by construction**. Both replies are source literals, so any process started from the same commit holds byte-identical data without exchanging anything; distribution of the artefact in version control is the entire mechanism by which two would-be instances agree. That property is what makes the absence of replication harmless here — there is no write path on which two instances could conflict, and no read path whose answer depends on which instance serves it. §6.1.4.3 records the same finding as a data-redundancy analysis, and §6.2.6.3 draws it.

#### 6.2.2.6 Backup Architecture

No backup exists, and none is required: with nothing persisted, there is no state whose loss a backup could prevent and no recovery point to restore to.

| Backup concern | Position as built | Evidence |
|---|---|---|
| Data backup, snapshot or dump | Not applicable — no store, no file written, no session state; a restart loses nothing because nothing accumulated | §3.5.2; `server.js:1-24` |
| Artefact backup | The tracked source tree in version control with one configured remote, `origin` | §6.1.4.3 |
| Dependency restoration | Regenerated by install, never backed up: `CI=true npm install --no-package-lock` resolves the newest 5.x each time, so the restored tree can differ between restores | `R-2`; `E-13` |
| Point-in-time recovery | Not applicable — no write-ahead log, no journal and no versioned object to recover to an earlier state | `server.js:1-24` |
| Restore procedure | Checkout the source, install the dependency, relaunch, await the readiness line, assert both replies | `R-2`, `R-3`; §6.1.4.2 |
| Backup verification or restore drill | None recorded; no restore is automated or exercised by anything in the repository | §5.4.6 |
| Retention of backups | Not applicable | §6.2.3.3 |

Because the recovery point is not a point in time but a commit, the recovery point objective is not applicable and the recovery time objective is unrecorded — the interval equals the operator's reaction time, since no supervisor restarts the process (`C-006`, §5.4.6). Restoring is therefore a version-control operation plus one install plus a manual relaunch, and its only precondition is a free port and a present `node_modules/`.


### 6.2.3 Data Management

No data lifecycle exists. Nothing accumulates, so nothing needs migrating, versioning, archiving, retrieving or invalidating. The five areas below record what each procedure would have operated on, and why that set is empty.

#### 6.2.3.1 Migration Procedures

No migration tool, migration directory, schema-version table or seed script exists, and the delivery path contains no step at which a migration could run: there is no CI, CD, container or orchestrator definition in the repository. Deployment is `node server.js` in the foreground.

Three changes that would be migrations in a stateful system exist here, and each has a different, entirely non-procedural resolution.

| Change | Actual procedure | Verified or recorded behaviour |
|---|---|---|
| Altering a field of a published reply | Edit the literal or the two response statements in `server.js`, then restart the process | The change takes effect at the next process start; there is no down-time window to schedule and no data to convert, because the old value is not stored anywhere |
| Adding a published path | Add another `app.get` registration | Automatically narrows the set of paths that `F-003` rejects, so the edit must be reviewed against `F-003-RQ-001` (§2.4.2, §2.4.3) |
| Changing the dependency tree | `CI=true npm install --no-package-lock`, then relaunch | Exit `0`; 68 packages added including `express@5.3.0`; the tracked lockfile stays byte-identical (`R-2`) |
| Recording a schema version | No mechanism — the version of the data model is the source commit | §6.2.3.2 |

Rollback is the same operation in reverse: restore the previous source and relaunch. Because no state is written, a rollback after a period of traffic is complete rather than only forward-compatible, and no data fix-up is possible or needed. The one non-reversible aspect of a change is the dependency install, whose range `^5.0.0` is unpinned: two installs of the same manifest can yield different trees, so an install cannot be quoted as a version (§2.4.6, `F-006-RQ-003`).

#### 6.2.3.2 Versioning Strategy

The system versions its package and its source, but it has no schema version, no data-layout version and no API version.

| Versioned item | Where recorded | Reproducible from the manifest alone |
|---|---|---|
| Package identity `hello_world` `1.0.0` | `package.json:2-3`; `package-lock.json:2-3` | Yes |
| Declared dependency `express ^5.0.0` | `package.json:11-13` | No — the lockfile records only the root package, so each install resolves the newest 5.x (`E-13`, `F-006-RQ-003`) |
| Published reply contract | The source commit; there is no contract artefact, OpenAPI document or versioned URL | Only by commit — no `/v1` prefix and no content negotiation exists (§6.1.2.2) |
| Stored data layout | Not applicable — nothing is stored, so there is no layout to version or to migrate between versions | Not applicable |
| Requirement baseline | `blitzy/documentation/Technical Specifications.md`, written against baseline v1.0.0 at commit `9a12e26` | Those delivery records are documentation only and execute nothing (§5.2.8) |

Version compatibility is therefore a question about code, not data: a client sees the reply that the running commit produces, and nothing in the repository constrains which commit may serve which client. Two versions of the service cannot run side by side on one host anyway (`C-006`), so there is no version-skew interval in which two differing answers could be observed.

#### 6.2.3.3 Archival Policies

No archival policy exists. Archival presumes accumulation, and there is none: a request leaves no trace, so there is no history to tier, no cold store to move it to, no purge job and no retention clock to expire it.

| Candidate for archival | Accumulates | Position |
|---|---|---|
| Reply payloads | No | Both are source literals regenerated per request (`server.js:11`, `server.js:17`) |
| Request records | No | Neither handler reads or records the request; stdout stays at one line after 60+ requests including 50 concurrent (§5.4.2) |
| Startup record | No | One line per process lifetime from a one-shot `listening` listener, so volume is constant and rotation is unnecessary in practice (`server.js:22-24`) |
| Error records | No | Produced only by the two fatal startup classes `E-1` and `E-2`, to stderr, once per failed launch (§5.4.3.1) |
| Session or cache entries | No | No session store, cookie parser or cache is mounted (§5.4.4) |

The only durable copy of any exchange is the one the caller holds, because nothing in the system records that a request was served, rejected or malformed (§5.4.2). For a fixture whose contract is two constant replies this is sufficient, and `README.md:2` fixes that scope: long-lived data would be a departure from the project's declared purpose (`C-001`).

#### 6.2.3.4 Data Storage and Retrieval Mechanisms

Storage is compile-time. The values live in `server.js` as literals, become module constants when the file is evaluated, and are read by reference when a route matches. There is no read path to a disk, a network service or a shared memory segment.

| Data item | Where it is stored | How it is retrieved | Lifetime |
|---|---|---|---|
| `'Hello, World!\n'` | The `res.end` argument at `server.js:11` | Read by the handler matched for `GET /` | Process lifetime; recompiled at every start |
| `'Good evening\n'` | The `res.end` argument at `server.js:17` | Read by the handler matched for `GET /good-evening` | Process lifetime; recompiled at every start |
| Bind coordinates `127.0.0.1`, `3000` | Module constants at `server.js:3-4` | Passed to `app.listen` at `server.js:20` and interpolated into the readiness line at `server.js:23` | Process lifetime |

**Retrieval.** There is no query language, no cursor, no read amplification and no round trip: retrieval is a reference to a constant already in memory, so the read completes in the same tick as its dispatch (§6.1.2.6). No result can be stale, because the value cannot change while the process runs.

**Writes.** There are none to a store. The final statement of each handler, `res.end` (`server.js:11`, `server.js:17`), writes to the caller's socket rather than to any durable location, and a request that is rejected writes nothing at all — the framework's `404` is generated per request from the request's own method and path (§2.4.3).

**Durability and immutability.** Durability is not a property the system offers or needs: a restart loses no state because none accumulated, which is what makes a fail-fast process acceptable (§6.1.4.3). The literals are immutable by the language, and no update path exists — an operator cannot change a reply without editing the source, so there is no write conflict, no lost update and no need for a transaction, isolation level or lock.

#### 6.2.3.5 Caching Policies

No caching layer exists at any tier: no in-process cache, no response-cache validator, no shared cache and no proxy. The verified responses to both published paths carry `X-Powered-By`, `Content-Type`, `Content-Length`, `Date`, `Connection` and `Keep-Alive` only — no `ETag`, no `Cache-Control` and no `Last-Modified` (§3.5.3).

| Cache tier | Present | Consequence |
|---|---|---|
| In-process cache or memoisation | No | No cache object or map exists in `server.js`; every request reads the same constant, which is already the cheapest possible source |
| HTTP response validators | No | Both handlers terminate with `res.end`, bypassing the Express response helpers that would generate an `ETag`, so the transitively installed `etag` and `fresh` packages are never exercised (§3.5.3) |
| Freshness directives | No | No `Cache-Control` or `Expires` is emitted, so no client or intermediary is given a caching instruction |
| Shared cache, reverse proxy or CDN | No | No proxy of any kind is tracked (§3.6.3) |
| Connection reuse (state kept between requests, though not a cache) | Yes | The runtime advertises `Keep-Alive: timeout=5`; three sequential requests were verified on one socket (§5.1.3.1) |

The policy position follows from those facts and is worth stating plainly, because it is counter-intuitive for content that never changes. The two replies are immutable for the life of a process and byte-identical across processes started from the same commit, so the data is maximally cacheable in principle; yet the implementation offers no validator and no freshness instruction, so no client can revalidate and no intermediary is told anything. Every reply therefore transfers its full 13 or 14 bytes, and no `304` path exists anywhere in the system. There is nothing to invalidate, so the absence costs nothing operationally — it is simply a capability the branch does not have.


### 6.2.4 Compliance Considerations

No compliance obligation has a subject matter in this system, because no personal, sensitive, financial or business data enters it. What the five areas below record is chiefly negative evidence, together with the three properties that make the negative evidence hold: no request is read, no connection is initiated, and the listener is confined to loopback.

#### 6.2.4.1 Data Retention Rules

No retention rule exists and none is expressed in the repository. The complete inventory of data that enters the process, and how long each item exists, is short enough to state exhaustively.

| Data category | Enters the process | Retained | Evidence |
|---|---|---|---|
| Request method and path | Yes — matched by the router, and reflected inside the framework `404` body for an unmatched path | In memory for the life of that response only; the `404` text is generated per request and discarded | `server.js:8-18`; §2.4.3 |
| Query parameters, headers, cookies, request body | No — neither handler reads `req`, and no body parser is mounted | None | `server.js:8-18`; §3.5.2; §5.2.3 |
| Identity, credential or account data | No — nothing is authenticated and no credential is read, stored or validated | None | §5.4.4 |
| Reply payloads | Yes, as constants | Process lifetime, in the module's constant area | `server.js:11`, `server.js:17` |
| Startup readiness line | Yes, one line per process lifetime | In the operator's stdout capture, for as long as the operator keeps it | `server.js:22-24` |

Two points follow. The only request-derived value that ever exists in the process is the method and path of an unmatched request, and it exists only long enough for the framework to render an error page; its safety rests on Express's escaping rather than on project code (§2.4.3, §5.4.4). And because the system is stateless, a retention clock would have nothing to expire: there is no row, no document, no session and no log entry to age out, so no purge or deletion procedure can be defined.

#### 6.2.4.2 Backup and Fault Tolerance Policies

No backup policy, no fault-tolerance policy and no availability target is recorded in the repository (`C-010`).

| Policy area | Position as built | Evidence |
|---|---|---|
| Recovery point objective | Not applicable — nothing is persisted, so no data loss is possible on restart | §3.5.2; `server.js:1-24` |
| Recovery time objective | Not recorded; the interval equals the operator's reaction time, because nothing restarts the process automatically | `C-006`; §5.4.6 |
| Backup and restore | Not applicable — no store, no file written, no session state; the recoverable artefact is the source tree | §5.4.6 |
| Fault tolerance | Fail-fast startup and a bind-gated readiness signal; every request-time failure returns to a healthy process | §5.4.3.1; `AD-7` |
| Redundancy or failover | Absent — one process, one socket, loopback only; a second instance exits `1` | §6.1.4.4; `E-1` |
| Graceful shutdown and drain | Absent — no signal handler and no `server.close`, so in-flight responses are cut on termination | `E-11` |

The policies the system relies on are therefore procedural rather than automated: `R-1` clears a port conflict, `R-2` reinstalls the dependency, `R-3` relaunches and awaits the readiness line, and `R-4` leaves a rejected request to the caller because the process stayed healthy (§5.4.3.3). None of the four is triggered by anything inside the repository, and none is recorded as a contractual commitment. §6.1.4 extends this analysis to the resilience patterns the system does not have.

#### 6.2.4.3 Privacy Controls

No privacy control is implemented, and the reason is that the system processes no personal data. That determination rests on three structural facts rather than on a declaration: neither handler reads `req`, so nothing a caller sends can reach a variable; nothing is written anywhere, so nothing can be disclosed later; and the process initiates no outbound connection, so nothing can leave the host.

| Privacy control | Present | Position |
|---|---|---|
| Data minimisation | Yes, by construction | The request is not read at all, so no field can be over-collected (`server.js:8-18`) |
| Network confinement | Yes, and it is the only control | Non-loopback sources are refused by the kernel before the process is involved (`server.js:3`, `E-10`) |
| Encryption in transit | No | Cleartext HTTP on loopback; no `https` module, certificate or TLS option (`server.js:1`, `server.js:20`) |
| Anonymisation, pseudonymisation or erasure | Not applicable | No personal data is stored, so there is nothing to anonymise, export or erase |
| Tracking, cookies or sessions | Absent | No cookie parser or session store is mounted (§5.4.4) |
| Secret and key handling | Absent | No `.env` file, vault client, secret literal or `process.env` read exists in project code |

Two consequences bear on any future datastore. First, there is **nowhere to keep a credential**: a store would need a secret, and the branch has no secret store and no configuration surface at all — host and port are immovable literals (`C-002`), and `PORT` and `HOST` were verified to have no effect. Second, exposure cannot be increased by configuration alone, so the privacy posture cannot silently degrade: widening the bind requires editing `server.js:3`, and doing so would require TLS, authentication and per-path authorisation to be added together, because the design has no partial state in which any one of them suffices (§5.4.4).

#### 6.2.4.4 Audit Mechanisms

There is no audit mechanism. Nothing in the system records that a request was served, rejected or malformed.

| Audit artefact | Present | What it contains |
|---|---|---|
| Request or access log | No | Neither handler writes anything; stdout stays at one line after 60+ requests including 50 concurrent (§5.4.2) |
| Startup record | Yes — the only routine record | The exact line `Server running at http://127.0.0.1:3000/`, unprefixed: no timestamp, level, request identifier or structured field (§5.4.2) |
| Failure record | Yes, startup failures only | A stderr diagnostic and exit status `1` for `E-1` and `E-2`; nothing for request-time failures, because the process stays healthy (§5.4.3.1) |
| Change record | Yes, outside the process | Version-control commits are the only record of what changed and when |
| Metrics, tracing or correlation identifiers | No | No metric endpoint, exporter, span or correlation value exists (§5.4.1) |
| Data-access audit | Not applicable | There is no data store whose access could be recorded |

The audit consequence is precise: the caller holds the only per-request record of any exchange, and the operator must capture stdout from the launching process to retain even the startup line. Any future store would therefore need audit capability built from nothing — a log sink that does not exist, a request identifier that does not exist, and a timestamp source that the current single output line does not use.

#### 6.2.4.5 Access Controls

The system has one access control, and it is the bind address. Nothing sits behind it to authorise, because there is no protected resource.

| Control layer | Present | Evidence |
|---|---|---|
| Network reachability | Yes — the listener is bound to the literal `127.0.0.1`; non-loopback connections are refused by the kernel before the process is involved | `server.js:3`; `E-10`; `AD-5` |
| Authentication | No — no credential is read, stored or validated; neither handler reads `req` | `server.js:8-18`; §5.4.4 |
| Authorisation by resource | No — both published paths are equally reachable and there is no identity, role or data set to check against | `server.js:8-18` |
| Encryption in transit | No — plain HTTP over loopback, no `https` module or certificate | `server.js:1`, `server.js:20` |
| Session and cookie handling | No — no cookie parser or session store is mounted | §5.4.4 |
| Credential or secret management | No — no `.env` file, vault client or `process.env` read exists | §5.4.4 |
| Least privilege over stored data | Not applicable — the process opens no store connection and writes no file; its only filesystem interaction is loading its own module and its dependency | `server.js:1`; §3.5.1 |

Two properties make this posture stable rather than accidental. Exposure cannot be widened by configuration: `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000` and refused `4000`, so a widened bind requires a code edit (`C-002`). And there is no data-level authorisation to design, because there is no data set — the process holds two constants that any caller reaching the listener reads identically. A datastore would introduce the first resource in the system's history that could be accessed differently by different callers, and with it the first need for a credential store, an authorisation model and an access record, none of which exists.


### 6.2.5 Performance Optimization

There is no query to optimise, no cache to tune and no pool to size. What the system has instead is a cost profile: dispatch over two route layers, three synchronous writes, and a reply that closes in the same tick. This sub-section records that profile against each of the five optimisation areas, together with the runtime defaults that set the actual ceiling. No performance requirement, latency budget, throughput figure or availability target exists in the repository (`C-010`), so the figures below describe the system as built rather than commitments it makes.

#### 6.2.5.1 Query Optimisation Patterns

No query language, statement, plan or cursor exists, because there is no store to query. The nearest equivalent is per-request dispatch and serialisation cost, and it is as small as a program of this shape allows.

| Per-request work | Cost as built | Evidence |
|---|---|---|
| Route dispatch | Two route layers compared; no middleware chain is traversed, because no `app.use` is registered | `server.js:8`, `server.js:14`; §5.2.3 |
| Handler body | Three synchronous writes with no I/O and no `await`: set status, set `Content-Type`, end the response | `server.js:9-11`, `server.js:15-17` |
| Serialisation | None — a constant string is handed to `res.end`; no JSON encoding, template rendering or object traversal occurs | `server.js:11`, `server.js:17` |
| `Content-Length` computation | Performed by Express from the body string, so the header cannot disagree with the literal it describes | §2.4.1 |
| Cache warm-up, connection acquisition or index seek | Not applicable — the value is already a module constant and the only connection is the caller's | `server.js:1-24` |

Two patterns stand in for query optimisation and are worth naming, because they are why the reply completes in the same tick. The first is the **absence of a middleware chain**: with two direct route registrations and no `app.use`, dispatch costs two comparisons rather than a stack walk. The second is the **raw response path**: both handlers write through `res.statusCode`, `res.setHeader` and `res.end` rather than through Express's response helpers, which skips serialisation and validator generation entirely (§6.1.3.4). Verified behaviour matches the cost model — 50 concurrent requests (25-way parallelism) all returned `200`, and the response closes without an intervening event-loop turn (§5.4.5).

#### 6.2.5.2 Caching Strategy

There is no caching strategy, at any tier. No in-process cache object or map exists in `server.js`; no `ETag`, `Cache-Control` or `Last-Modified` is emitted, so no client can make a conditional request and no `304` path exists; and no shared cache or proxy is tracked (§6.2.3.5, §3.5.3).

| Optimisation lever | Applied | Effect |
|---|---|---|
| In-memory constant instead of a store lookup | Yes | Zero I/O per request; the value is in the module's constant area before the first request arrives |
| Conditional requests via `ETag` and `If-None-Match` | No | A client cannot revalidate; every response carries its full 14 or 13 bytes |
| Freshness directives via `Cache-Control` or `Expires` | No | No caching instruction reaches an intermediary, which may apply its own heuristic freshness instead |
| Compression | No compression middleware is mounted | Bodies are 14 and 13 bytes, so the saving would be nil (§6.1.3.4) |
| Keep-alive connection reuse | Yes, runtime default | `Keep-Alive: timeout=5` advertised; three sequential requests were verified on one socket (§5.1.3.1) |

The absence costs nothing measurable here and is worth describing accurately rather than as a defect: a cache exists to avoid recomputing or refetching a value, and this value is a constant in the process's own memory, so a cache would add a lookup to a read that is already free. Its absence becomes a real constraint only for a client or intermediary that would benefit from revalidation, and no such consumer is identified in the repository (`A-002`).

#### 6.2.5.3 Connection Pooling

No connection pool exists, because a pool manages outbound connections and the process opens none: `server.js:1` imports only `express`, and no client SDK, database driver or socket call appears anywhere in the module. The only connections are inbound accepted sockets, owned by the Node.js HTTP server rather than by project code.

| Pooling concern | Position as built | Evidence |
|---|---|---|
| Outbound datastore or service pool | Absent — no client, no outbound connection, no pool configuration | `server.js:1-24`; §3.4 |
| Inbound connection handling | One listener; each accepted socket served by the single event loop, with keep-alive reuse and idle teardown about 6.0 s | §5.4.5; `E-9` |
| Admission queue | The kernel's listen backlog of 511 pending connections — the only place work waits and the effective capacity ceiling | §6.1.3.1 |
| Pool sizing, idle timeouts, health checks or validation queries | Not applicable — the mechanisms a pool supplies have no counterpart here | §6.2.5.5 |

The consequence for capacity planning is that the listener, not the application, sets the limit: a pool would exist to bound and reuse expensive connections to a remote resource, and the only resource this process holds is the socket the caller already owns.

#### 6.2.5.4 Read/Write Splitting

Not applicable. There is no read path and no write path to split: each request is a pure function of its path returning a constant, so no statement could be routed by type, and there is no primary whose writes a replica could consume. The system has no read replica candidate, no write primary, no routing rule and no consistency model — a repeated request yields the same literal, so a read served twice returns the same two possible answers by construction rather than by replication lag.

The only distinction resembling a split is between the two published paths, and it is a distinction without interaction: each `app.get` registration owns its own literal and reads nothing the other produced (`server.js:8`, `server.js:14`). Requests to different paths cannot observe one another, and requests to the same path cannot observe earlier ones (§3.5.2).

#### 6.2.5.5 Batch Processing Approach

No batch processing exists in any form: no bulk endpoint, no background job, no queue consumer, no timer, no scheduler and no write-behind buffer.

| Batching mechanism | Present | Position |
|---|---|---|
| Bulk or batched request endpoint | No | Only two `GET` registrations exist; no `POST` route and no body parser is mounted, so no batch payload could be accepted | 
| Background job, queue or stream | No | No broker client, producer, consumer, timer or scheduler appears in the branch (§3.5.1) |
| Amortised or write-behind persistence | No | Nothing is written, so there is no write volume to amortise (§6.2.3.4) |
| Amortisation that does exist | Yes, at the transport layer | Keep-alive reuses one socket across sequential requests instead of repeating the handshake (§5.1.3.1) |
| Log or output batching | Not needed | Output is one readiness line per process lifetime, so volume is constant at any traffic level (§5.4.2) |

Load evidence in place of a batching design: 50 concurrent requests all returned `200`, and the process's stdout stayed at a single line, so neither per-request state nor output volume grows with concurrency (§5.4.5). The work a future store would need to batch — commits, index maintenance, log flushes — has no mechanism behind it today; it would require the queue or job infrastructure that §3.5.1 records as absent.


### 6.2.6 Required Diagrams

The three diagrams below are the ones this section requires. Because the system has no persistent layer, each records the absence as a structure: the systems that would normally appear in these views have no counterpart here, and the reading notes identify which nodes are real, which are non-persisted, and which paths the code prevents.

#### 6.2.6.1 Database Schema Diagram

**Diagram 6.2.6-A — Entity-relationship view of an empty schema: three non-persisted structures, no key and no relationship.**

```mermaid
erDiagram
    SOURCE_LITERAL_ROOT_REPLY {
        int statusCode "server.js:9 - value 200"
        string contentType "server.js:10 - value text/plain"
        string body "server.js:11 - value Hello, World!"
    }
    SOURCE_LITERAL_GOOD_EVENING_REPLY {
        int statusCode "server.js:15 - value 200"
        string contentType "server.js:16 - value text/plain"
        string body "server.js:17 - value Good evening"
    }
    MODULE_BIND_COORDINATES {
        string hostname "server.js:3 - value 127.0.0.1"
        int port "server.js:4 - value 3000"
    }
```

Reading notes. This diagram is the honest form of an ERD for a system with no schema: it contains no persisted entity, no primary key, no foreign key, no unique constraint, no index and **no relationship line at all**, because none of the three blocks refers to either of the others. The `body` rows are the two string literals; `statusCode` and `contentType` are the two response statements that accompany each literal; `MODULE_BIND_COORDINATES` is the pair of module constants passed to `app.listen` (`server.js:20`) and interpolated into the readiness line (`server.js:23`). None of the eleven fields is stored: all are either compiled into the module or assigned at request time from a constant, and all cease to exist when the process exits. A fourth field of the response tuple, `Content-Length`, is derived by Express from the body and therefore has no declaration site to cite (§6.2.2.2). The absence of cardinality notation is likewise deliberate: a repeated request adds no row, and neither literal is a parent or child of the other.

#### 6.2.6.2 Data Flow Diagram

**Diagram 6.2.6-B — Data flow across the process: two literals in, two replies out, nothing stored in between.**

```mermaid
flowchart LR
    Caller["Caller on loopback"]

    subgraph Process["One Node.js process - server.js, 24 lines"]
        Router["CMP-2 router<br/>two route layers compared"]
        HandlerRoot["CMP-3 handler for GET /<br/>three literal writes"]
        HandlerEvening["CMP-3 handler for GET /good-evening<br/>three literal writes"]
        LiteralRoot["Constant - Hello, World!<br/>server.js:11"]
        LiteralEvening["Constant - Good evening<br/>server.js:17"]
        Reject["CMP-4 framework 404<br/>generated per request"]
    end

    subgraph PersistentLayer["Persistent layer - absent, nothing crosses"]
        NoStore["No database, no cache,<br/>no file, no queue, no object store"]
        NoEgress["No outbound connection<br/>npm registry at install time only"]
    end

    Caller -->|"HTTP/1.1 request"| Router
    Router -->|"path matches /"| HandlerRoot
    Router -->|"path matches /good-evening"| HandlerEvening
    Router -->|"no layer matched"| Reject
    LiteralRoot -->|"read, no query issued"| HandlerRoot
    LiteralEvening -->|"read, no query issued"| HandlerEvening
    HandlerRoot -->|"200, text/plain, 14 bytes"| Caller
    HandlerEvening -->|"200, text/plain, 13 bytes"| Caller
    Reject -->|"404, text/html, nothing stored"| Caller
    HandlerRoot -.->|"no write, no read-back"| NoStore
    HandlerEvening -.->|"no write, no read-back"| NoStore
    Reject -.->|"writes nothing"| NoStore
    NoStore -.->|"no connection exists to open"| NoEgress
```

Reading notes. The solid edges are the whole of the system's data flow, and it is a cycle through no store: the request supplies a path, the path selects one of two constants, and the constant becomes the response. The edges from each constant to its handler are labelled "no query issued" because retrieval is a reference to a value already in memory rather than a fetch — the read cannot be stale and adds no latency turn (§6.2.3.4). Every dashed edge points into the persistent layer, and the layer is empty: those arrows record the structural fact that no request, on either published path or on a rejected path, produces a write of any kind (`server.js:8-18`). The single dashed edge from the empty layer to "No outbound connection" is the second half of the same fact — since nothing is stored, there is nothing to fetch from a remote service, and the process initiates no connection at all (§3.4). The `404` branch is included because it is the only place a request-derived value exists in the process at all: the framework reflects the request's method and path inside its error page, in memory, for the life of that response (§6.2.4.1).

#### 6.2.6.3 Replication Architecture Diagram

**Diagram 6.2.6-C — Replication architecture: source distribution in place of data replication, with both fan-out paths blocked.**

```mermaid
flowchart TB
    Source["Source tree in version control<br/>server.js, package.json, package-lock.json"]
    Install["Install at build time<br/>CI=true npm install --no-package-lock"]
    Proc["One Node.js process<br/>both replies held as constants"]
    Socket["One listening socket<br/>127.0.0.1:3000"]

    subgraph NoReplica["Replication targets - none reachable"]
        SameHost["Second instance on the same host<br/>EADDRINUSE, exit 1"]
        OtherHost["Instance on another host<br/>loopback-unreachable"]
        NoMechanism["Absent mechanisms: replication log,<br/>change stream, standby, failover"]
    end

    subgraph NoBackup["Backup and restore - no data to copy"]
        NoVolume["No volume, snapshot, dump<br/>or point-in-time log"]
        Restore["Restore is code only:<br/>checkout, install, relaunch"]
    end

    Source -->|"the only distribution path"| Install
    Install -->|"node server.js"| Proc
    Proc -->|"app.listen"| Socket
    Proc -.->|"port 3000 is a literal"| SameHost
    Proc -.->|"bind is 127.0.0.1"| OtherHost
    SameHost -.->|"would also need a supervisor"| NoMechanism
    OtherHost -.->|"would also need a proxy"| NoMechanism
    Proc -.->|"nothing accumulated"| NoVolume
    NoVolume -.->|"so the artefact is the recovery point"| Restore
```

Reading notes. The three solid edges on the left are the entire replication story: the source tree is installed and started, and the resulting process holds both replies as constants. That is why the system needs no replication — any two processes started from the same commit are byte-identical without exchanging anything, so the property replication exists to provide is obtained from the build instead (§6.2.2.5). The two dashed nodes in the replication subgraph are not components of this system: each is a path the corresponding literal prevents — `server.js:4` blocks a second process on the same host (`E-1`, verified) and `server.js:3` blocks any instance on another host (§6.1.3.1). The remaining dashed edges name the mechanisms that would have to exist for either path to be viable, and none is tracked in the branch. The backup subgraph carries the same shape: because nothing accumulates, there is no volume to snapshot, and the recovery point is the commit rather than a point in time, which makes restore a code operation (`R-2`, `R-3`) instead of a data operation.


### 6.2.7 References

**Repository files cited as evidence.**

- `server.js` — the entire runtime surface and the whole of the system's data: the single `express` import and the absence of any other (line 1), the binding constants (lines 3-4), the Express application (line 6), the two `app.get` registrations with their literal replies and raw response statements (lines 8-18), the `app.listen` bind (line 20), and the one-shot `listening` readiness line (lines 22-24). Every claim that the system reads no request, performs no I/O and holds no state beyond two constants rests on this file.
- `package.json` — package identity `hello_world` `1.0.0` (lines 2-3), the deliberately failing `test` script (`C-004`), the unusable `main` entry and absent `start` script (`C-005`), and the single declared dependency `express ^5.0.0` (lines 11-13) that establishes the absence of any driver, client or ORM.
- `package-lock.json` — `lockfileVersion` 3 with only the root package entry (lines 1-13), establishing that no dependency version is pinned and that `npm ci` fails (`E-13`), which is why dependency state is not reproducible and why the migration and versioning findings in §6.2.3.1 and §6.2.3.2 take the form they do.
- `README.md` — project name `hao-backprop-test` and the "test project for backprop integration. Do not touch!" instruction that fixes change-control boundary `C-001`.
- `blitzy/documentation/Technical Specifications.md` — the baseline specification for the pre-Express revision at commit `9a12e26`, which records the absence of persistence and of caching as architecture decisions; documentation only, executing nothing (§5.2.8).
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — delivery status and the four open delivery decisions that §2.4.8 lists and §6.2.1 cross-references.
- `blitzy/documentation/` — holds exactly those three delivery records and no code, configuration or manifest of its own.
- Repository root — confirmed by directory listing and `git ls-files` to hold four tracked files plus the `blitzy/` folder: no schema, migration, seed, ORM configuration, container, proxy, CI or infrastructure file of any kind.

**Version-control evidence.**

- Branch `abk-8313-qa` at `efe3107` — the documented state and the subject of every statement in this section.
- Branch `main` at `edfc6e8` — carries `userService.js`, the nine-line CommonJS module returning a literal user object; the closest the repository has ever come to a data-access layer, and still stateless (§6.2.2.1).
- Branch `origin/Fllow-branch` at `9a12e26` — the predecessor 14-line `node:http` server, which establishes that the two reply literals and the loopback coordinates predate the Express change.
- Full-history file list (`git log --all --diff-filter=A`) — establishes that no schema, migration, seed or data-access file has ever existed on any branch.

**Published sections cross-referenced by this section.**

- Section 2.4 (Implementation Considerations) — constraints `C-001`, `C-002`, `C-004`, `C-005`, `C-007`, `C-010`; assumption `A-002`; the `Content-Length` derivation (§2.4.1); duplicated response idiom (§2.4.2); the 404 reflection of method and path (§2.4.3); immovable coordinates (§2.4.4); and the open delivery decisions (§2.4.8).
- Section 3.4 (Third-Party Services) — the npm registry as the only endpoint, contacted at install time only; no runtime egress.
- Section 3.5 (Databases & Storage) — the primary finding this section extends: no store, cache, session store or message broker; the complete verified response header set (§3.5.3); the persistence-as-implemented table (§3.5.2).
- Section 3.6 (Development & Deployment) — absence of containerisation (§3.6.3) and of CI/CD (§3.6.4), which removes any delivery step at which a migration could run.
- Section 5.1 and 5.2 (High-Level Architecture, Component Details) — components `CMP-1` to `CMP-7`, the absence of outbound integration (§5.1.3.2), and the middleware-free dispatch path behind §6.2.5.1.
- Section 5.3 (Technical Decisions) — architecture decisions `AD-1` to `AD-7`, in particular `AD-5` (loopback bind as the sole security control) and `AD-7` (readiness from `server.once('listening')`).
- Section 5.4 (Cross-Cutting Concerns) — observability (§5.4.1), logging (§5.4.2), error classes `E-1` to `E-14` and procedures `R-1` to `R-4` (§5.4.3), the authentication and authorization posture (§5.4.4), performance and the absence of SLA targets (§5.4.5) and disaster recovery (§5.4.6).
- Section 6.1 (Core Services Architecture) — the single-process, single-listener topology whose data consequences this section records, and the redundancy, failover and capacity analyses of §6.1.4 and §6.1.3.

**Verification evidence supporting statements in this section.**

- Exhaustive case-insensitive text sweep of all four tracked code and configuration files for `db`, `store`, `persist`, `save`, `insert`, `select`, `table`, `collection`, `schema`, `migrat`, `seed`, `backup`, `replica`, `cache`, `ttl`, `pool`, `transaction`, `commit`, `rollback` and `orm` — no match in any file, confirming that every datastore mechanism recorded as absent in §6.2.2 to §6.2.5 is absent from the code rather than merely undocumented.
- Absence of `node_modules/` in the checkout, confirming that no dependency beyond the manifest's single declaration could be resident.
- Runtime behaviour recorded in Sections 3.5, 4.1 and 5.4: both published paths return `200`, `text/plain` and their exact literals; the verified responses carry no `ETag`, `Cache-Control` or `Last-Modified`; 50 concurrent requests all returned `200` with stdout held at one line; a second instance exits `1` with `EADDRINUSE`; `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000`.
- No external web source was consulted for this section; every statement rests on the repository and on the verification results recorded in the sections listed above.


## 6.3 Integration Architecture

### 6.3.1 API Design

**Integration Architecture is applicable in the inbound direction only.** The repository names its counterparty — `README.md:2` reads "test project for backprop integration. Do not touch!" — so an external system exists and calls this service. The repository ships the called side of that integration and nothing else: two `GET` operations published on one loopback listener, with no client, SDK, webhook or outbound call anywhere in the branch (`server.js:1` imports only `express`).

**Message-oriented integration is not applicable for this system.** No message broker, queue, topic, stream, scheduler, worker or batch job exists, and none can be introduced without a second dependency: `package.json:11-13` declares `express ^5.0.0` as the only dependency and `package-lock.json:1-13` records the root package alone. Sub-section 6.3.2 records that determination against each requested message-processing area.

#### 6.3.1.1 Applicability Determination and Integration Posture

**Table 6.3.1-A — Integration constructs searched for across all four tracked code and configuration files, with results.**

| Construct group | Terms searched | Result |
|---|---|---|
| Outbound clients and egress | `fetch`, `axios`, `request`, `superagent`, `got`, `http.request`, `https`, `tls`, `dns`, `dgram`, `webhook`, `graphql`, `grpc` | No match; `server.js:1` imports `express` only |
| Contracts and description artefacts | `openapi`, `swagger`, `raml`, `pact`, `schema`, `contract`, `yaml` | No match; tracked extensions are `js`, `json` and `md` |
| Routing, mediation and gateways | `gateway`, `proxy`, `nginx`, `envoy`, `ingress`, `upstream`, `middleware`, `cors`, `helmet` | No match; no `app.use` registration exists |
| Authentication and authorization | `auth`, `token`, `bearer`, `jwt`, `oauth`, `apikey`, `credential`, `secret`, `cookie`, `session`, `role`, `scope`, `acl`, `rbac` | One incidental match: `package.json:9` (`"author": "hxu"`) |
| Rate limiting and traffic control | `limit`, `quota`, `throttle`, `429`, `retry-after`, `x-ratelimit` | No match |
| Versioning and caching headers | `api-version`, `/v1`, `accept-version`, `negotiation`, `cache-control`, `etag`, `last-modified` | No match; `version` appears only as package metadata (`package.json:3`; `package-lock.json:3-9`) |
| Messaging, events and scheduling | `event`, `emit`, `publish`, `subscribe`, `topic`, `channel`, `broker`, `queue`, `kafka`, `amqp`, `sqs`, `sns`, `stream`, `batch`, `cron`, `schedule`, `worker` | No match; the only registered listener is `server.once('listening', …)` at `server.js:22` |

Three properties of the code fix the posture of every API decision below.

**Table 6.3.1-B — Structural facts that determine the interface, and what each one removes from the design.**

| Structural fact | Consequence for the interface | Evidence |
|---|---|---|
| Neither handler reads `req` | The operations have no input: no path parameter, query parameter, header or body field can influence a reply, so there is no request schema to validate, authorise or version | `server.js:8-18`; verified with `Authorization`, `X-Api-Key` and `Accept` headers present |
| Each reply is a constant literal | The whole contract is status `200`, `Content-Type: text/plain` and a 14- or 13-byte body; nothing is computed from the exchange | `server.js:11`, `server.js:17` |
| One dependency and no configuration surface | No gateway, router policy, auth middleware, limiter or validator can be present, so each cross-cutting API concern is answered "absent", with the runtime or kernel mechanism that occupies its place | `package.json:11-13`; `server.js:3-4`; `C-002` |

**Table 6.3.1-C — Requested API-design area, determination for this system, and the as-built stand-in.**

| Requested area | Determination | As-built stand-in |
|---|---|---|
| Protocol specification | Applicable — one wire contract exists and is fully observable | HTTP/1.1 over cleartext TCP on `127.0.0.1:3000`, runtime-owned framing (§6.3.1.2) |
| Authentication methods | Not present | The loopback bind: only a same-host caller can connect (§6.3.1.3) |
| Authorization framework | Not present | Every reachable caller receives identical replies; secrecy is not a concept here (§6.3.1.4) |
| Rate limiting strategy | Not present | Runtime timers and the kernel accept queue; the budget belongs to the caller (§6.3.1.5) |
| Versioning approach | Not present on the wire | Package version `1.0.0` and the source commit identify the baseline (§6.3.1.6) |
| Documentation standards | Not present in the repository | Source literals are the machine-readable contract; this specification is the only written reference (§6.3.1.7) |

This determination is consistent with §3.4.1 (the npm registry is the only third-party endpoint and is contacted at install time only), with §5.1.3.2 (no outbound pattern of any kind), with decision `AD-5` (the loopback bind is the whole access control) and with assumption `A-002` (the integration harness is driven entirely from outside the repository).

#### 6.3.1.2 Protocol Specifications

The interface is HTTP/1.1 over TCP on the literal `127.0.0.1:3000`. Transport, parsing, header handling and socket lifecycle belong to Node.js through the `http.Server` that `app.listen` creates (`node_modules/express/lib/application.js:597-606`); matching, the `HEAD` and `OPTIONS` responses, `X-Powered-By` and the unmatched-request reply belong to Express. Project code contributes nine statements of routing configuration and response writing (`server.js:3-24`).

**Table 6.3.1-D — The complete published operation set, verified on the wire.**

| Operation | Response | Noteworthy headers | Evidence |
|---|---|---|---|
| `GET /` | `200`, `text/plain`, 14 bytes `Hello, World!\n` | `X-Powered-By: Express`, `Content-Length: 14` | `server.js:8-12`; verified |
| `GET /good-evening` | `200`, `text/plain`, 13 bytes `Good evening\n` | `X-Powered-By: Express`, `Content-Length: 13` | `server.js:14-18`; verified |
| `HEAD` on either path | `200`, same headers, no body, no `Content-Length` | `Content-Type: text/plain` | `router/lib/route.js:92` appends `HEAD` to a `GET` registration; verified |
| `OPTIONS` on either path | `200`, `text/plain`, 9 bytes `GET, HEAD` | `Allow: GET, HEAD`, `X-Content-Type-Options: nosniff` | `router/index.js:179-180, 734-746`; verified |
| Any unpublished path or other method | `404`, `text/html; charset=utf-8`, 139-154 bytes | `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff` | `finalhandler/index.js:107, 267-268`; verified for `GET /nope`, `POST /good-evening`, `PUT /`, `DELETE /good-evening` |

Matching is Express's default: case-insensitive, trailing-slash tolerant, query string discarded. Verified variants — `/good-evening/`, `/GOOD-EVENING` and `/good-evening?version=2` all return `200` with the 13-byte body, and `/?x=1` returns the 14-byte body.

**Table 6.3.1-E — Protocol layer, as built, and the party that owns its behaviour.**

| Layer | As built | Owner | Evidence |
|---|---|---|---|
| Transport | Cleartext TCP on `127.0.0.1:3000`; non-loopback sources refused by the kernel | OS kernel and Node.js `node:net` | `server.js:3-4`; `E-10` |
| Application protocol | HTTP/1.1; HTTP/1.0 answered with `Connection: close` | Node.js HTTP parser behind `node:http` | `application.js:597-606`; verified |
| Framing and connection reuse | `Connection: keep-alive`, `Keep-Alive: timeout=5`; idle socket destroyed after about 6.0 s | Node.js HTTP server defaults | `E-9`; verified |
| Malformed or oversized frames | `400`, `431`, or `408` after about 88.6 s, with `Connection: close` | Node.js parser and header timer | `E-3` to `E-6`; verified |
| Serialisation | Raw `res.end` string writes; `Content-Length` computed from the literal | Express on `ServerResponse` | `server.js:11, 17`; §5.2.4 |
| Media types | `text/plain` with no charset parameter for both replies; `text/html; charset=utf-8` for the `404` | Project code and `finalhandler` | verified |
| Content negotiation | Absent: `Accept: application/json` was answered `text/plain` with no `Vary` header | — | verified |
| Security and caching headers | Only the framework defaults listed above; no `ETag`, `Cache-Control`, `Last-Modified`, `Strict-Transport-Security` or `Server` | Express and `finalhandler` | §3.5.3; verified |

No transport security exists: the listener is plain HTTP, the module imports no `https`, and no certificate, keystore or TLS option appears in the branch. Traffic confidentiality therefore rests on the loopback interface, not on the protocol.

#### 6.3.1.3 Authentication Methods

No authentication mechanism exists. Neither handler reads `req`, so no credential of any form can influence a reply.

**Table 6.3.1-F — Authentication mechanism, presence, and what stands in its place.**

| Mechanism | Present | Position |
|---|---|---|
| `Authorization` header, `Bearer` token, API key | No | Verified: a request carrying `Authorization: Bearer abc` and `X-Api-Key: k` was answered exactly as a bare request, and no reply — including `404` — carried `WWW-Authenticate` |
| Client certificate or mutual TLS | No | Plain HTTP listener; no `https` import, no certificate file tracked (`server.js:1`, `server.js:20`) |
| Token issuance, introspection, OIDC or JWT | No | No identity dependency, no credential store, no outbound path to validate against (§3.4.2) |
| Credential or secret in configuration | No | No `process.env` read, no `.env` file, no vault client, no secret literal (§5.4.4) |
| Network-level admission | **Yes — the only mechanism** | The listener binds the literal `127.0.0.1` (`server.js:3`); a non-loopback source is refused by the kernel before the process is involved (`E-10`, `AD-5`) |

The consequence for the integration is precise and worth stating plainly: this service does not establish who is calling, and does not need to. The caller's identity is presumed by the only gate that exists — being on the host or in the same network namespace — and a request that clears that gate is served identically regardless of what it carries. There is consequently no credential for the harness to obtain, present, rotate or revoke, which is why §3.4.2 records no identity service and why `AD-5` describes the bind as the complete access control. The bind cannot be widened by configuration: `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000`.

#### 6.3.1.4 Authorization Framework

No authorization framework exists. There is no identity to authorise, no role or scope to evaluate, and no resource whose access differs by caller: both published paths answer every reachable caller with the same constant.

**Table 6.3.1-G — Authorization concern, presence, and the as-built reality.**

| Concern | Present | As built |
|---|---|---|
| Model — RBAC, ABAC, ACL, policy engine | No | No policy, role, scope or permission construct appears in any tracked file |
| Enforcement point | No | The router's match decides only whether a path is published; it grants no entitlement per caller |
| Per-path distinction | No | `/` and `/good-evening` are equally unguarded and carry identical response shapes (`server.js:8-18`) |
| Deny path | No | An unpublished path or method yields the framework `404`, not `401` or `403`; neither status is reachable (`E-7`, `E-8`) |
| Credentials or privileges held by the process | No | No outbound call, no file write, no store connection, no secret: least privilege by absence (§5.4.4) |

The only access boundary the system expresses is therefore **published against unpublished**, and it is a route-table fact rather than an authorization decision: adding an `app.get` registration widens what is served, and removing one narrows it (`F-003`). Verified statuses on the wire are `200`, `404` and the runtime's `400`, `408` and `431`; the only denial a caller can observe is the absence of a route, and it is the requirement `F-003` rather than an error in the design.

Two boundaries matter for any future change. Widening the bind would require authentication, per-path authorization and TLS to be introduced together, because the design has no partial state in which any one of them suffices (§5.4.4). And `C-001` governs the question outright: `README.md:2` instructs that the project not be touched, so an authorization model here would be a departure from the fixture's stated purpose rather than a strengthening of it.

#### 6.3.1.5 Rate Limiting Strategy

There is none, in any layer. No limiter, quota, burst control or throttling directive is configured, and no `429` path exists in the code.

**Table 6.3.1-H — Traffic-control element, presence, and what bounds traffic in its place.**

| Element | Present | What occupies its place |
|---|---|---|
| Application rate limit, quota or token bucket | No | Nothing: a caller's request rate is unconstrained by the service |
| `429`, `Retry-After`, `RateLimit-*` headers | No | Verified: 400 concurrent requests over 10 sockets all returned `200` in 57 ms, and no response carried a rate-limit header |
| Admission ceiling | Runtime and kernel | The listen backlog of 511 pending connections is the only place work waits (§5.4.5, §6.1.3.1) |
| Frame-size limit | Runtime | A header block of roughly 20 KB is rejected `431` (`E-4`) |
| Request timer | Runtime | A stalled header block is answered `408` after about 88.6 s (`E-5`) |
| Idle connection teardown | Runtime | A kept-alive socket idle for about 6.0 s is destroyed (`E-9`) |
| Backpressure | Single event loop | Handlers are three synchronous writes with no `await`, so requests never interleave mid-reply (§5.2.4) |

Two consequences follow for the integration. First, **throttling is a caller-side responsibility**: the harness owns its own pacing because the service never signals a slow-down — the reachable statuses are `200`, `400`, `404`, `408` and `431`, so a client cannot be told to back off. Second, **capacity is a descriptor and event-loop question, not application work**: dispatch costs two layer comparisons and a reply closes in the same tick, so the ceiling is the single listener and its accept queue rather than any per-request cost. A burst that exceeds the queue is met by connection refusal or latency, not by an error status, which is recorded in §6.1.4.5 as the service's degradation posture. No latency, throughput or availability target exists against which any limit could be set (`C-010`).

#### 6.3.1.6 Versioning Approach

The wire carries no version of any kind: no versioned URL segment, no version header, no version query parameter and no media-type versioning.

**Table 6.3.1-I — Versioning lever, presence, and the evidence.**

| Lever | Present | Evidence |
|---|---|---|
| URL path versioning (`/v1/…`) | No | Verified: `/v1/`, `/v1/good-evening` and `/api/v1/good-evening` all return `404` |
| Query-parameter or header versioning | No | Verified: `/good-evening?version=2` returns `200` with the ordinary 13-byte body; no version header is read or emitted |
| Content negotiation by media type | No | Verified: `Accept: application/json` changes nothing and no `Vary` header is emitted |
| Package identity | Yes — the only version that exists | `hello_world` `1.0.0` at `package.json:2-3` and `package-lock.json:2-3` |
| Dependency pin | No | `express ^5.0.0`; the tracked lockfile records no `express` entry, so each install resolves the newest 5.x (`F-006-RQ-003`, `E-13`) |
| Contract version | Implicit — the source commit | The two literals and the route table in `server.js:8-18`; no contract artefact or change log is tracked |

Because the reply is a literal, the contract's version is whichever commit is running, and a caller learns the version only by observing the reply. There is no deprecation policy, no sunset header and no compatibility window to honour, and none is needed structurally: a second instance cannot bind port `3000` on the same host (`E-1`), so two versions of the service cannot serve side by side and there is no version-skew interval in which two differing answers could be compared. A change to either literal or to the route table is a breaking change to the integration, visible at the commit and only at the commit — the verified three-commit history of the branch (`296f9d0`, `59dcfa5`, `a36702e`) is the record of the interface as it has actually evolved.

#### 6.3.1.7 Documentation Standards

No API description artefact is tracked. There is no OpenAPI or Swagger document, no RAML file, no Postman collection, no JSON schema and no documentation route: a request for `/docs` or `/openapi.json` is handled like any other unpublished path and returns the framework `404`.

**Table 6.3.1-J — Documentation artefact, presence, and what serves in its place.**

| Artefact | Present | What serves in its place |
|---|---|---|
| Machine-readable contract (OpenAPI 3.x or equivalent) | No | The three statements per handler at `server.js:9-11` and `server.js:15-17` are the contract |
| In-repository prose reference | Partial | `README.md:1-2` names the project and its role, and lists no endpoint, header or status |
| Hosted documentation endpoint | No | No documentation route; such a request returns `404` with `Content-Security-Policy: default-src 'none'` |
| Response schema | No separate artefact | The body is the schema: a 14-byte or 13-byte string with `Content-Type: text/plain` |
| Error catalogue | No artefact in the repository | This document: error classes `E-1` to `E-14` in §5.4.3.1 and the rejection envelope of §5.1.1.4 |
| Change record | No changelog | The commit history, in particular `296f9d0` (dependency), `59dcfa5` (second route) and `a36702e` (bind-gated readiness) |
| Consumer-facing specification | Outside this repository | The harness's own expectations, assumed in `A-002` and not written down here |

Two properties qualify that absence. The contract is small enough to be self-describing: one status, one media type, two literals on one address, so the drift risk a schema normally removes does not arise. And nothing in the repository keeps any document in step with the code — `npm test` prints `Error: no test specified` and exits `1` (`C-004`, `C-007`), no linter or type checker is installed, and no CI pipeline is tracked (§3.6.4) — so review is the only mechanism by which the written contract and the running behaviour stay aligned. The delivery records under `blitzy/documentation/` are not that reference: they describe the pre-Express revision, execute nothing, and govern only where they agree with `server.js` and `package.json` (§5.2.8).


### 6.3.2 Message Processing

**Message Processing is not applicable for this system.** No broker, queue, topic, exchange, stream, partition, consumer group, scheduler or worker exists in the repository, and none can exist without a second dependency: `server.js:1` imports `express` and nothing else, and `package.json:11-13` declares only `express ^5.0.0`. All communication in the system is synchronous HTTP request-response inside one process.

**Table 6.3.2-A — Messaging construct, evidence of its absence, and what occupies its place.**

| Construct | Evidence of absence | What occupies its place |
|---|---|---|
| Message broker, queue or topic | No client library, no broker configuration, no host or port for one; the only socket in the process is the inbound listener (`server.js:20`) | A synchronous reply in the same event-loop turn (§5.1.3.2) |
| Producer or consumer | No publish, send or subscribe call; the only registered listener is `server.once('listening', …)` (`server.js:22`) | Two in-process Node.js events (§6.3.2.2) |
| Stream or change-data pipeline | No stream API use, no cursor, no offset, no checkpoint | HTTP bodies are framed and discarded unread |
| Scheduler, cron or background worker | No timer, interval, scheduler package or process manager is tracked | Nothing runs except the listener |
| Dead-letter queue or redelivery store | No queue, no retention, no acknowledgement | The caller receives the status directly or the connection is refused |

This finding matches §3.4 (no message broker or event submission), §3.5 (no message queue or stream in the storage inventory) and §5.1.3.2 (no asynchronous pattern anywhere in the architecture). The sub-sections below state, for each requested message-processing area, what exists in its place and at what scope.

#### 6.3.2.1 Event Processing Patterns

The system does process events, but only Node.js `EventEmitter` events inside one process — not messages crossing a boundary. Two are registered or emitted in the system's lifetime.

**Table 6.3.2-B — Every event that exists in the system, its emitter, its consumer and its lifetime.**

| Event | Emitter and consumer | Pattern | Evidence |
|---|---|---|---|
| `request` | `node:http` `Server` emits; the Express application consumes it as the request handler | In-process dispatch, one callback per HTTP request, synchronous completion | `server.js:6`; `application.js:152-161`; §5.1.3.1 |
| `listening` | The `http.Server` returned by `app.listen` emits; the project's `once` listener consumes it | One-shot notification to stdout, never re-emitted | `server.js:20-24`; `F-005` |
| `error` | The same server, when the bind fails | **Unhandled** — no listener is registered, so Node.js aborts the process with exit `1` | `E-1`; verified |
| Any custom or domain event | Nothing emits one | Absent | `server.js:1-24` contains no `emit` call |

The `listening` listener is the closest thing to an outbound event in the system, and its properties are worth stating exactly: it is one-shot by construction (`once`, `server.js:22`), it fires at most once per process, it carries no payload beyond the two module literals interpolated into the string, it is not addressable or queryable, and its behaviour on failure is silence — a denied bind prints nothing and exits `1` (`C-008`, `AD-7`). That silence is deliberate: Express registers a trailing `app.listen` callback on the server's `error` event as well as `listening` (`application.js:597-606`), so attaching to `listening` is what makes the readiness line a trustworthy positive signal and its absence a trustworthy negative one (§5.4.1).

There is **no event-driven integration pattern in either direction**: no publish-subscribe, no event notification to a remote system, no webhook emission, no callback registration offered to a caller, and no subscription to anything. Requests are not treated as events either — neither handler inspects one, so no request-derived event is created, queued or emitted.

#### 6.3.2.2 Message Queue Architecture

There is none. The process owns one inbound socket and no outbound connection, so there is no queue to enqueue to, no consumer to drain one, and no delivery guarantee to specify.

**Table 6.3.2-C — Queue element, presence, and the runtime mechanism that limits work in its place.**

| Queue element | Present | What exists in its place |
|---|---|---|
| Broker connection, channel or session | No | No client library and no endpoint; the only socket is the listener (`server.js:20`) |
| Queue, exchange or topic definition | No | No configuration file of any kind is tracked; coordinates are module literals (`server.js:3-4`) |
| Producer, consumer or worker pool | No | One event loop, one process, no cluster or worker thread (§6.1.3.1) |
| Ordering, delivery guarantee, visibility timeout | No | The HTTP response is the only acknowledgement, and it is written before the handler returns |
| Admission buffering | Kernel only | The listen backlog of 511 pending connections — a kernel queue, not a message queue (§5.4.5) |
| In-flight message retention | No | Nothing is retained: stdout holds one line and the process holds no per-request state (§5.4.2) |

The absence has a precise engineering meaning: because there is no queue, there is no buffering of work the service cannot yet do. Work that cannot be accepted immediately waits in the kernel accept queue or is refused, and once accepted it is served to completion in the same tick as dispatch (`server.js:9-11`, `server.js:15-17`). A caller that needs queuing, retry or ordering must supply it outside this repository, which is consistent with `A-002`: the harness drives the integration and owns its own behaviour.

#### 6.3.2.3 Stream Processing Design

No stream processing exists. The Node.js stream API is available in the runtime and is never used by project code: there is no `req.pipe`, no `data` listener, no transform, no `readline`, no backpressure handling and no chunk-boundary logic anywhere in `server.js`.

**Table 6.3.2-D — Stream concern, presence, and the as-built behaviour.**

| Stream concern | Present | As built |
|---|---|---|
| Streaming source or sink | No | Both replies are string literals written in one `res.end` call (`server.js:11, 17`); the install-time download of 68 packages is npm's own stream, not project code |
| Incremental consumption of a request body | No | Neither handler reads `req`; the parser frames and consumes the body so the next request on the connection is unaffected (verified with a `Content-Length: 5` body before a pipelined second request) |
| Chunked transfer encoding | Runtime only | Accepted and framed by the parser; never consumed or rejected by project code |
| Backpressure | No application-level handling | Replies are 14 and 13 bytes, written synchronously; there is no buffer to fill |
| Ordering within a stream | Not applicable | No stream exists; ordering across requests is the caller's own serialisation per connection |
| Consumer offsets or checkpoints | No | Nothing is retained between requests, so there is nothing to resume |

The only sense in which data arrives incrementally is the byte stream of a single HTTP message, and that is parsed entirely by Node.js before a handler runs (§5.1.3.1). Because the handlers ignore the body, an unread request body cannot desynchronise the connection and cannot influence a reply — verified: `GET /` carrying a 5-byte body returned the ordinary 14-byte response, and a second request on the same socket 300 ms later was answered correctly.

#### 6.3.2.4 Batch Processing Flows

No batch flow exists at run time: no bulk endpoint, no background job, no file-processing step, no write-behind buffer and no aggregation of requests.

**Table 6.3.2-E — Batch mechanism, presence, and what exists in its place.**

| Batch mechanism | Present | Position |
|---|---|---|
| Bulk or batched request operation | No | Only two `GET` registrations exist; no body parser is mounted and no batch payload could be accepted (`server.js:8-18`) |
| Scheduled or periodic job | No | No timer, interval, scheduler or process manager is tracked |
| Aggregating or amortising work | No | Each request is served independently and identically; nothing accumulates (§6.2.5.5) |
| Amortisation that does exist | Yes, at the transport layer | Keep-alive reuses one socket across requests (`Keep-Alive: timeout=5`, `E-9`) — connection reuse, not batching |
| Output batching | Not needed | One 41-byte readiness line per process lifetime; volume stays constant at any traffic level (§5.4.2) |
| Batch flow in the project lifecycle | One — install time | `CI=true npm install --no-package-lock` resolves the single declared range into 68 packages in `node_modules/` in one operation, and is the branch's only outbound network activity (§3.4) |

The last row is the only operation in this repository that resembles batch processing, and it runs before the service starts rather than inside it: a single resolution step, a single network dependency (`registry.npmjs.org`), no incremental progress that project code observes, and an unpinned result — the tracked lockfile records no `express` entry, so each batch resolves the newest 5.x (`E-13`, `F-006-RQ-003`).

#### 6.3.2.5 Error Handling Strategy

Error handling in this system is entirely the runtime's and the framework's, plus one deliberate startup design decision. Project code contains no `try`, no `catch`, no `throw`, no error-handling middleware and no `process.on` handler; the classification below is the one the code actually produces.

**Table 6.3.2-F — Failure class, who detects it, outcome, and evidence.**

| Failure class | Detected by | Outcome | Evidence |
|---|---|---|---|
| `E-1` port `3000` already held | Kernel, surfaced by Node.js | Unhandled `error` event: stderr diagnostic, exit `1`, no readiness line | `server.js:20-24`; verified |
| `E-2` `express` unresolvable | Node.js module loader | Process aborts with exit `1`, no readiness line | `server.js:1`; verified |
| `E-3` to `E-6` malformed, oversized or stalled framing | Node.js HTTP parser and header timer | `400`, `431` or `408` with `Connection: close`; process stays healthy | §5.4.3.1; verified |
| `E-7`, `E-8` unpublished path or non-`GET` method | Express router and `finalhandler` | `404` with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`; process stays healthy | `finalhandler/index.js:107, 267-268`; verified |
| `E-9` idle kept-alive socket | Runtime idle timer | Socket destroyed after about 6.0 s, no response | verified |
| `E-14` exception inside a handler | Nobody — unreachable | Three literal writes with no I/O and no `await` cannot raise; no `5xx` path exists | `server.js:9-11, 15-17` |

**Retry, backoff and redelivery are absent, and correctly so.** The service initiates no call it could retry, and it holds no message it could redeliver; the only retryable actor is the caller. Retrying from the caller's side is safe by construction: neither handler reads the request and neither mutates anything, so a repeated request returns the same literal and produces no side effect — no idempotency key, deduplication window or request identifier is needed or present.

**No dead-letter path exists** because no message can fail permanently: an unpublished route is a `404` computed per request from the request's own method and path, not a stored item. What would be a poison message in a queue-based design is here a client-side framing error answered `400` and then forgotten, and the process is left healthy — after every verified `400`, `431`, `408` and `404`, both published paths still answered `200` with stdout at one line.

**Startup failures are terminal and non-retrying.** Both fatal classes end the process with empty stdout and exit `1`, so a failed instance cannot report itself ready and cannot be mistaken for a healthy one (`C-008`). Recovery is a manual four-step procedure — free the port (`R-1`), install the dependency (`R-2`), relaunch and await the readiness line (`R-3`), assert both replies — and no supervisor, service unit or restart policy exists in the repository to perform any of it automatically (§6.1.4.2).

**Error visibility is the caller's, not the service's.** Nothing is logged per request, so a rejected request leaves no record in the process (§5.4.2); the caller sees the status and owns any decision that follows (`R-4`). For an integration fixture whose contract is two constant replies, this is sufficient: the harness either receives the expected literal or it does not, and the only failure it cannot diagnose from the response is the service being absent altogether, which appears as `ECONNREFUSED` at its own socket (`E-12`).


### 6.3.3 External Systems

The system has exactly two external counterparts: an inbound caller, which `README.md:2` names as the "backprop integration", and the public npm registry, which it contacts once per checkout at install time. It calls no API, consumes no service and depends on no third party for any reply it gives.

#### 6.3.3.1 External System Inventory

**Table 6.3.3-A — Every external dependency of this system, its direction, and the mechanism that carries it.**

| External dependency | Direction and timing | Mechanism as built | Evidence |
|---|---|---|---|
| Integration harness ("backprop", `README.md:2`) | Inbound, every request | `GET` on `127.0.0.1:3000` over loopback; the repository supplies the callee only | `server.js:8-18`; §5.1.4; `A-002` |
| Public npm registry (`registry.npmjs.org`) | Outbound, install time only | npm resolution of `express ^5.0.0`; unauthenticated, default registry, no mirror configured | `package.json:11-13`; §3.4.1 |
| Node.js runtime and its built-in `http`, `net` and event modules | Host-provided, always | Supplied by the operator, not vendored; the only version floor is Express's own `node >= 18` | `server.js:1`; `application.js:597-606` |
| Host OS kernel and loopback interface | Local, always | Socket bind, accept queue, refusal of non-loopback sources and of a second bind | `server.js:3-4`; `E-1`, `E-10` |
| Operator terminal or CI runner | Local, launch and stdout | `node server.js` or `npm start`; one 41-byte readiness line; exit status on failure | `server.js:22-24`; `F-005` |
| Any external API, identity provider, queue, datastore or cloud service | **Not present** | No client library, no endpoint, no credential, no configuration | `server.js:1-24`; §3.4.1 |

**Table 6.3.3-B — External dependency categories confirmed absent, with the evidence that rules each one out.**

| Category | Present | Evidence |
|---|---|---|
| Outbound HTTP or REST calls at run time | No | `server.js:1` imports `express` only; no `fetch`, no client library, no URL literal in any tracked file |
| Webhook emission or callback registration | No | No outbound request path exists to emit one, and no callback registration is offered |
| Identity, payment or SaaS provider | No | No SDK dependency, no credential reference, no `process.env` read |
| Message broker, cache or object store | No | No client library and no endpoint configuration (§3.4.1, §3.5.1) |
| Telemetry, APM or error-reporting SaaS | No | `console.log` to stdout is the only sink; no agent, exporter or DSN (§3.4.3) |
| CDN, proxy or edge provider | No | No proxy, ingress or distribution definition is tracked (§3.6.3) |

The practical consequence is that no third party participates in serving a request: every reply is computed in-process from a string literal, so no external availability, latency or quota can affect it, and there is no outbound credential to store or rotate. The only dependency that can prevent the system from starting is the registry at install time — without a resolvable `node_modules/`, `require('express')` fails and the process exits `1` (`E-2`).

#### 6.3.3.2 Third-Party Integration Patterns

Only one third-party interaction pattern exists in the branch, and it is a build-time dependency-resolution pattern rather than a service integration.

**Table 6.3.3-C — The registry interaction, end to end.**

| Stage | As built | Consequence | Evidence |
|---|---|---|---|
| Declaration | One range, `express ^5.0.0`, in the manifest | Any 5.x satisfies it, so the installed version can change between installs of the same manifest | `package.json:11-13` |
| Locking | None effective: the tracked lockfile records the root package and no `express` entry | `npm ci` fails with `EUSAGE`; the documented install is `CI=true npm install --no-package-lock` | `package-lock.json:1-13`; `E-13` |
| Resolution | npm contacts its default registry over HTTPS; no mirror, no scoped registry, no token, no `.npmrc` | Requires registry access; a fresh offline build cannot produce `node_modules/` | §3.4.4 |
| Result | 68 packages installed, `express` resolved to `5.3.0` (engines `node >= 18`); the tracked lockfile stays byte-identical | The installed tree is not reproducible from repository state alone | §5.1.3.5; `F-006-RQ-003` |

No other third-party pattern is instantiated. The patterns that a service integration normally uses — synchronous API client with retry, circuit breaking, asynchronous publish, webhook receiver, batch file exchange — are all absent, and each lacks the prerequisite that would make it possible: an outbound client, a broker, a listener other than the HTTP one, or a shared file contract (§6.1.2.5, §6.1.2.6, §6.3.2). The system's own posture is therefore the **callee-only, no-egress** pattern: it accepts connections on a loopback socket and initiates none, which is what makes third-party availability irrelevant at run time (§3.4.4).

#### 6.3.3.3 Legacy System Interfaces

No legacy interface is active on this branch: no SOAP or CORBA endpoint, no fixed-width or EDI file exchange, no legacy database link, no mainframe or LDAP gateway. The two historical states that exist in version control are recorded here because they are the only evidence of how the current interface came to be.

**Table 6.3.3-D — Historical revisions of the interface, and what each one means for a consumer today.**

| Revision | Shape of the interface | Relationship to today | Evidence |
|---|---|---|---|
| `origin/Fllow-branch` at `9a12e26`, and `main` at `edfc6e8` | A 14-line `node:http` server: `http.createServer` answering **every** path and method with `200`, `text/plain`, `Hello, World!\n`; no `404` path existed | Predecessor of the current interface; the loopback coordinates and the 14-byte reply are unchanged, but the catch-all behaviour is gone | `git show 9a12e26:server.js` |
| `abk-8313-qa` at `efe3107` (this branch) | Express 5.3.0: two `GET` routes, `HEAD` and `OPTIONS` answered by the router, everything else `404` | The interface every statement in this section describes | `server.js:1-24` |
| `main`'s `userService.js` (`edfc6e8`) | A nine-line CommonJS module exporting `getUser(id)`, returning a literal object | Not an interface: it is not imported by that branch's `server.js`, opens no socket, and is absent from this branch | `git show main:userService.js`; §6.1.2.1 |

Two compatibility facts follow. **What was preserved:** the address (`127.0.0.1:3000`), the pre-Express readiness line text and the `My, World!`-shaped literal on `/` all predate the migration, so a consumer that called `GET /` and asserted `200`, `text/plain` and `Hello, World!\n` is unaffected by it. **What changed:** the predecessor answered every path and every method with `200`, whereas the current build answers `404` for anything outside the two registered routes and rejects non-`GET` methods other than `HEAD` and `OPTIONS`. A legacy caller that relied on the catch-all behaviour is a breaking case for this branch, and it is the reason `F-003` exists as a requirement rather than as an incident. No version negotiation exists by which such a caller could discriminate the two behaviours on the wire (§6.3.1.6) — the only discriminator is the commit that is running.

#### 6.3.3.4 API Gateway Configuration

No API gateway, reverse proxy, ingress controller or load balancer exists in front of the listener, and no configuration for one is tracked: no nginx, Envoy or HAProxy file, no container or Kubernetes manifest, no cloud gateway resource, no infrastructure-as-code definition (§3.6.3, §6.1.2.4). The listener is addressed directly at `127.0.0.1:3000`.

**Table 6.3.3-E — Gateway function, presence, and the as-built substitute.**

| Gateway function | Present | As-built substitute |
|---|---|---|
| Request routing to backends | No | The Express router inside the process — two registered layers, in-process |
| TLS termination | No | None; the listener is plain HTTP and the traffic stays on loopback |
| Authentication and authorization offload | No | The loopback bind is the sole access control (`AD-5`); no policy to offload |
| Rate limiting and quota enforcement | No | None; the kernel accept queue is the only admission control (§6.3.1.5) |
| Request and response transformation | No | None; the handlers write literals and read nothing (`server.js:8-18`) |
| Aggregate observability at the edge | No | No access log, metric or trace anywhere in the path (§5.4.1) |
| Remote exposure | No | None: the bind is the literal `127.0.0.1` and cannot be widened by configuration (`C-002`; `A-001`) |

The absence is structural rather than an omission, and it has one operational consequence a reader should not miss: **the service is unreachable from another host.** Because the bind is a module literal and `PORT` and `HOST` were verified to have no effect, exposing the service to a remote consumer would require a code edit plus — if the traffic were to leave the host — the TLS, authentication and authorization layers that the design does not have (§5.4.4). Any gateway in front of this service would therefore be introduced outside this repository, and it would be a gateway for a single backend on a loopback socket.

#### 6.3.3.5 External Service Contracts

Two contracts exist, neither of them written down in the repository as a schema or a service-level agreement, and neither enforced by anything in the branch.

**Table 6.3.3-F — Counterparty, the contract as this side implements it, and what enforces it.**

| Counterparty | Contract as implemented here | Enforced by | Evidence |
|---|---|---|---|
| Integration harness | `GET /` → `200`, `text/plain`, `Hello, World!\n`; `GET /good-evening` → `200`, `text/plain`, `Good evening\n`; anything else → `404` | Two route registrations and their literals — nothing tests them | `server.js:8-18`; `F-001-RQ-001`, `F-002-RQ-001`; `C-004`, `C-007` |
| Integration harness, readiness | One 41-byte line `Server running at http://127.0.0.1:3000/` per process lifetime, emitted only after a successful bind | `server.once('listening', …)` — the one designed guarantee | `server.js:22-24`; `F-005`; `C-008`; `AD-7` |
| Public npm registry | One resolution of the range `express ^5.0.0`, producing a 68-package tree | npm, at install time only; the result is not pinned by the tracked lockfile | `package.json:11-13`; `package-lock.json:1-13`; `E-13` |
| Any other external service | None | — | §6.3.3.1 |

**No SLA, KPI or availability commitment exists anywhere in the checkout** (`C-010`): no latency or throughput target, no error-rate budget, no uptime window, no support commitment and no contract test. The timing and capacity figures recorded in this document — `Keep-Alive: timeout=5`, idle teardown about 6.0 s, `408` at about 88.6 s, listen backlog 511 — are runtime and kernel defaults observed during verification, not negotiated terms (§6.1.3.5). The only contractual statements the repository makes are therefore behavioural: which status, media type and bytes a caller receives for each path, and the ordering rule that a request may be sent once the readiness line has appeared (`A-003`).

Contract drift is undetectable from inside the system, and that is the sharpest finding in this sub-section. No test suite exists — `npm test` prints `Error: no test specified` and exits `1` — no linter or type checker is installed, and no CI pipeline is tracked, so a change to a literal, a status or a route is caught only by the external harness or by review. The consuming side owns both the expectation and the detection, which is the intended shape for a fixture whose `README.md:2` role is to be a target for an external integration rather than a service with an availability target.


### 6.3.4 Integration Architecture Diagrams

Six diagrams record the integration architecture: the integration flow, the API layering, the message flow, and three sequence diagrams for the key flows. Because the system has one inbound channel and no outbound one, each diagram shows a single real path and marks the absent paths as absent rather than leaving them implicit.

#### 6.3.4.1 Integration Flow Diagram

**Diagram 6.3.4-A — Integration flow: one inbound channel over loopback, one install-time channel, and no runtime egress.**

```mermaid
flowchart LR
    subgraph CallerSide["Caller side - boundary B-1"]
        Harness["Integration harness<br/>sends GET on loopback"]
        Operator["Operator or CI<br/>launches, captures stdout"]
    end

    subgraph HostSide["Host - boundary B-2"]
        Kernel["OS kernel<br/>loopback accept, second-bind refusal"]
        subgraph ProcSide["Node.js process - boundary B-3"]
            Listener["CMP-1 listener<br/>node:http server on 127.0.0.1:3000"]
            Router["CMP-2 Express router<br/>two route layers"]
            HandlerRoot["CMP-3 handler<br/>server.js:8-12"]
            HandlerEvening["CMP-3 handler<br/>server.js:14-18"]
            Reject["CMP-4 finalhandler<br/>404 page"]
            Ready["CMP-5 readiness notifier<br/>server.js:22-24"]
        end
    end

    subgraph BuildSide["Install time - boundary B-5"]
        Npm["npm install --no-package-lock"]
        Registry["Public npm registry"]
        Deps["CMP-6 installed tree<br/>68 packages"]
    end

    NoEgress["No outbound path<br/>no client, broker, datastore or telemetry"]

    Operator -->|"node server.js"| Kernel
    Harness -->|"HTTP/1.1 request"| Kernel
    Kernel -->|"accepted socket"| Listener
    Listener -->|"request event"| Router
    Router -->|"path matches /"| HandlerRoot
    Router -->|"path matches /good-evening"| HandlerEvening
    Router -->|"no layer matched"| Reject
    HandlerRoot -->|"200 text/plain, 14 bytes"| Listener
    HandlerEvening -->|"200 text/plain, 13 bytes"| Listener
    Reject -->|"404 text/html, CSP and nosniff"| Listener
    Listener -->|"response bytes"| Kernel
    Kernel -->|"returns to the caller"| Harness
    Listener -->|"listening event"| Ready
    Ready -->|"41-byte line on stdout"| Operator
    Registry -->|"resolution over HTTPS, no token"| Npm
    Npm -->|"writes node_modules"| Deps
    Deps -.->|"require at module load only"| Listener
    Router -.->|"no egress edge exists"| NoEgress
```

Reading notes. Exactly two channels cross the boundary of the process at run time: the inbound HTTP request (`server.js:3`, `server.js:20`) and the one-shot readiness line on stdout (`server.js:22-24`). Every arrow between `CMP-1` and `CMP-4` is an in-process call inside one event loop, not a network hop, which is why no gateway, discovery, retry or circuit-breaker node appears between them (§6.1.2). The dashed edge from the installed tree to the listener is load-time only: `require('express')` at `server.js:1` is the sole use of the dependency, and nothing at run time consults the registry. The dashed edge to "No outbound path" records a structural fact rather than a component — no statement in `server.js:1-24` opens a connection, so the service has no peer to call, and the only external system that can reach it is one already on the host (§6.3.3.1).

#### 6.3.4.2 API Architecture Diagram

**Diagram 6.3.4-B — API architecture: three layers inside one process, with each response field attributed to its owner.**

```mermaid
flowchart TB
    Request["Inbound HTTP request on 127.0.0.1:3000"]

    subgraph TransportLayer["Layer 1 - Node.js HTTP layer, node:http"]
        Parse["Parser, framing, header timer<br/>adds Date, Connection, Keep-Alive"]
    end

    subgraph FrameworkLayer["Layer 2 - Express framework, express 5.3.0"]
        Table["Two registered routes and framework defaults<br/>adds X-Powered-By; synthesises HEAD and OPTIONS"]
        Final["finalhandler 2.1.1<br/>adds Content-Security-Policy and nosniff"]
    end

    subgraph ProjectLayer["Layer 3 - Project code, server.js"]
        Handlers["Two handlers: status 200, text/plain, one literal<br/>server.js:8-18"]
        Bind["Coordinates and bind<br/>server.js:3-4, 20-24"]
    end

    subgraph Observed["Published surface a caller can observe"]
        S200["200, text/plain, 14 or 13 bytes<br/>Content-Length computed from the literal"]
        SOpt["200, Allow: GET, HEAD, 9-byte body"]
        S404["404, text/html, 139-154 bytes"]
    end

    Request --> Parse
    Parse --> Table
    Bind -->|"app.listen"| Parse
    Table -->|"matched GET route"| Handlers
    Table -->|"HEAD or OPTIONS"| SOpt
    Table -->|"no layer matches"| Final
    Handlers -->|"three literal writes"| Parse
    Handlers --> S200
    Final -->|"per-request error page"| Parse
    Final --> S404
    Parse -->|"serialised response"| Observed
```

Reading notes. The diagram separates the three layers by owner because that division is the API's most consequential fact: project code supplies only the status, the media type and a literal, while `Content-Length`, `Date`, `Connection` and `Keep-Alive` come from the Node.js HTTP layer, `X-Powered-By` comes from Express (`application.js:161`), the `Allow` header and the 9-byte `GET, HEAD` body come from the router's generated responder (`router/index.js:179-180, 734-746`), and the `404` page with its `Content-Security-Policy` and `X-Content-Type-Options` headers comes from `finalhandler` (`finalhandler/index.js:107, 267-268`). A caller inspecting headers therefore reads three different systems at once, and a change in any of them is a change to the observed contract. No authentication, rate-limit, versioning or content-negotiation node appears in the diagram because none exists at any layer: a request carrying `Authorization`, `X-Api-Key` and `Accept` headers was verified to produce exactly the same response as a bare one (§6.3.1.3, §6.3.1.6).

#### 6.3.4.3 Message Flow Diagram

**Diagram 6.3.4-C — Message flow: a synchronous five-step path through no messaging infrastructure.**

```mermaid
flowchart TB
    subgraph SyncPath["Inbound message path - synchronous, one event-loop turn"]
        M1["Request bytes on the accepted socket"]
        M2["Framed request: method, path, headers, body left unread"]
        M3["Route match against two layers"]
        M4["Constant reply entity: status, media type, literal"]
        M5["Response bytes written once by res.end"]
    end

    subgraph Absent["Messaging infrastructure - absent from the repository"]
        Q["No queue, topic, exchange or broker"]
        S["No stream, offset or checkpoint"]
        DL["No dead-letter path or redelivery"]
        J["No scheduler, worker or batch job"]
    end

    M1 --> M2 --> M3 --> M4 --> M5
    M2 -.->|"body framed by the parser, never consumed"| S
    M3 -.->|"no enqueue step exists between match and reply"| Q
    M3 -.->|"no match yields 404, not a queueable message"| DL
    M5 -.->|"no follow-up work is scheduled"| J
    Q -.->|"so there is no producer to build"| S
```

Reading notes. The solid chain is the whole of the message's life: it is parsed, matched, answered and finished in the same tick, with no retention between steps, because the handlers perform three synchronous writes with no `await` and no I/O (`server.js:9-11`, `server.js:15-17`). Each dashed edge states a specific absence at the step where a message-oriented system would place a queue operation: the request body is framed by the parser but never consumed, so no stream is read (§6.3.2.3); there is no point between route matching and the reply at which a message could be enqueued (§6.3.2.2); a non-match produces the framework `404` rather than a poison message (§6.3.2.5); and a completed reply schedules nothing behind it (§6.3.2.4). The kernel accept queue of 511 pending connections is deliberately not drawn as part of this path: it buffers connections before the message exists, not messages after they arrive (§6.1.3.1).

#### 6.3.4.4 Sequence Diagram: Bind-Gated Readiness and a Served Exchange

**Diagram 6.3.4-D — Startup signal and the first served request: readiness is emitted only after the bind succeeds.**

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator or CI
    participant P as Node.js process
    participant K as OS kernel
    participant R as Express router
    participant H as Route handler
    participant Hn as Integration harness

    Op->>P: node server.js
    P->>K: bind 127.0.0.1:3000
    alt bind granted
        K-->>P: listening event
        P->>Op: stdout: Server running at http://127.0.0.1:3000/
    else bind refused - EADDRINUSE
        K-->>P: error event with no listener
        P--xOp: stderr diagnostic, exit 1, no readiness line
    end
    Note over Op,Hn: the harness may send its first request once the line is observed
    Hn->>P: GET / on the same socket
    P->>R: request event
    R->>H: matched route for GET /
    H-->>P: status 200, Content-Type text/plain, body Hello, World!
    P-->>Hn: 200 OK, X-Powered-By Express, Content-Length 14
```

Reading notes. The first half of the diagram is the system's only designed integration guarantee (`F-005`, `C-008`, `AD-7`): the announcement hangs off `server.once('listening', …)` (`server.js:22-24`) rather than an `app.listen` callback, because Express registers a trailing callback on both `listening` and `error` (`application.js:597-606`), which would print readiness for a failed bind. The `else` branch is therefore terminal and silent on stdout, which is what makes "no line plus exit `1`" a reliable negative signal. The second half is the ordinary exchange and shows the direction of every dependency: the caller supplies a path, the router matches it, and the handler writes a literal it never derived from the request — `req` is not read at any point (`server.js:8-12`). The `Note` marks the only ordering rule the contract imposes on a consumer (`A-003`).

#### 6.3.4.5 Sequence Diagram: Rejected Request and Preserved Health

**Diagram 6.3.4-E — Rejected exchange: the framework answers, and the process stays healthy.**

```mermaid
sequenceDiagram
    autonumber
    participant Hn as Integration harness
    participant P as Node.js process
    participant R as Express router
    participant F as finalhandler
    participant S as stdout

    Hn->>P: POST /good-evening
    P->>R: request event
    R->>R: match method and path against two layers
    Note over R: no layer matches POST
    R->>F: forward the unmatched request
    F->>F: render Cannot POST /good-evening
    F-->>P: 404, text/html, CSP default-src none, nosniff
    P-->>Hn: 404 Not Found, Content-Length 152
    P-->>S: nothing written - stdout stays at one line
```

Reading notes. Every rejection in the system follows this shape: the parser or the framework answers, project code runs nothing and nothing is recorded. The verified figures are `152` bytes for `POST /good-evening`, `143` for `GET /nope`, `139` for `PUT /` and `154` for `DELETE /good-evening`, each carrying `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` from `finalhandler` (`finalhandler/index.js:107, 267-268`). The final arrow to stdout is the point of the diagram: after a rejection the process is unchanged, both published paths still answer `200`, and no retry, dead-letter or alert path is triggered anywhere (§6.3.2.5). Framing-level rejections take a different branch — the parser answers `400`, `431` or `408` before any route is consulted (`E-3` to `E-6`) — and have the same outcome for the process.

#### 6.3.4.6 Sequence Diagram: Install-Time Resolution Against the Registry

**Diagram 6.3.4-F — The only outbound exchange in the project's lifecycle, and it happens before the process starts.**

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator or CI
    participant N as npm
    participant Reg as Public npm registry
    participant Nm as node_modules

    Op->>N: CI=true npm install --no-package-lock
    N->>N: read package.json, dependency express ^5.0.0
    N->>Reg: HTTPS resolution of the range, no token
    Reg-->>N: express 5.3.0 plus 67 transitive packages
    N->>Nm: write 68 packages
    N-->>Op: exit 0, tracked package-lock.json unchanged
    Note over Op,Reg: no request-time call to the registry follows, ever
    Op->>Op: node server.js, then await the readiness line
```

Reading notes. This is the whole of the third-party integration, and its placement matters: it completes before the first process exists, so registry availability can prevent a start (`E-2`) but can never affect a reply (§3.4.4). The lockfile step is why the install is documented as `--no-package-lock`: the tracked `package-lock.json` records only the root package, so `npm ci` fails with `EUSAGE` (`E-13`), and the resolution is deliberately left unpinned — two installs of the same manifest can produce different trees, which is recorded as `F-006-RQ-003`. No credential is sent: the registry is npm's default, with no `.npmrc`, token or scoped-registry configuration in the branch (§6.3.3.2).


### 6.3.5 References

**Repository files cited as evidence.**

- `server.js` — the whole integration surface: the single `express` import and the absence of any other (line 1), the `hostname` and `port` literals that fix the address and the loopback access boundary (lines 3-4), the Express application (line 6), the two `app.get` registrations with their `statusCode`, `Content-Type` and literal bodies (lines 8-18), the `app.listen` bind (line 20), and the one-shot `listening` readiness listener (lines 22-24). Every claim that the service initiates nothing, reads no request and publishes exactly two operations rests on this file.
- `package.json` — package identity `hello_world` `1.0.0` (lines 2-3), the single declared dependency `express ^5.0.0` (lines 11-13) that makes the npm registry the only third-party integration, the absent `start` script and unresolved `main` (line 5), and the deliberately failing `test` script (line 7) that establishes there is no automated contract check.
- `package-lock.json` — `lockfileVersion` 3 with the root package entry alone (lines 1-13), establishing that no dependency version is pinned and that `npm ci` fails (`E-13`), which is why the install-time integration is described as an unpinned batch resolution.
- `README.md` — project name `hao-backprop-test` (line 1) and "test project for backprop integration. Do not touch!" (line 2), the only in-repository naming of the external counterparty and the change-control boundary `C-001` that governs every absence recorded in this section.
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — recorded divergences (the bind-gated readiness listener; `HEAD`/`OPTIONS` and case-insensitive matching answered `200`) and the open delivery decision on how the server is started, supervised and reached, which is the deployment-side consequence of having no gateway (§6.3.3.4).
- `blitzy/documentation/Technical Specifications.md` — the baseline specification written against the pre-Express revision at commit `9a12e26`; cited only through §5.2.8, which records that these records execute nothing and that `server.js` and `package.json` govern where they disagree.
- `blitzy/documentation/` — holds exactly those three delivery records and no code, configuration or manifest of its own.
- Repository root — confirmed by directory listing and `git ls-files` to hold four tracked files plus the `blitzy/` folder: no OpenAPI document, schema, gateway or proxy configuration, container manifest, infrastructure definition, CI pipeline or client code of any kind.

**Installed dependency source consulted.** The Express 5.3.0 tree produced by the documented install path (`CI=true npm install --no-package-lock`, 68 packages) is not tracked in the repository but was read to attribute each observed response field to its owner.

- `node_modules/express/lib/application.js` — line 161 sets `X-Powered-By`; lines 152-161 are `app.handle`, which falls through to the framework's default final handler; lines 597-606 are `app.listen`, which creates the `node:http` server and wraps a trailing callback in `once()` and registers it on the server's `error` event as well — the reason the readiness line hangs off `listening` instead (§6.3.4.4).
- `node_modules/router/index.js` — lines 179-180, 278-279 and 517 wrap the unmatched fallthrough with the generated `OPTIONS` responder; lines 734-746 build `Allow` and the `GET, HEAD` body.
- `node_modules/router/lib/route.js` — line 92 appends `HEAD` when a `GET` method is registered, which is why `HEAD` is answered `200` on both published paths.
- `node_modules/finalhandler/index.js` — line 107 builds the `Cannot <METHOD> <url>` message; lines 267-268 set `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`, the only security headers the system ever emits.
- Versions observed in that tree: `express` 5.3.0 (engines `node >= 18`), `router` 2.3.0, `finalhandler` 2.1.1, `once` 1.4.0; `etag` 1.8.1 and `fresh` 2.0.0 are installed but never exercised, because both handlers terminate with `res.end` and emit no validator.

**Version-control evidence.**

- Branch `abk-8313-qa` at `efe3107` — the documented state and the subject of every statement in this section.
- Commit `296f9d0` ("Declare express dependency in package.json"), `59dcfa5` ("Serve /good-evening from Express alongside the existing / route") and `a36702e` ("Gate the startup readiness log on a successful bind") — the three commits that produced the current interface, and the only record of how it has changed (§6.3.1.6, §6.3.3.3).
- Branch `main` at `edfc6e8` — carries `userService.js`, a nine-line CommonJS module exporting `getUser(id)` that returns a literal object; not imported by that branch's `server.js`, opens no socket, and absent from this branch (§6.3.3.3).
- Branch `origin/Fllow-branch` at `9a12e26` — the predecessor 14-line `node:http` server that answered every path and method with `200`, which establishes both what the Express migration preserved and the catch-all behaviour it removed (§6.3.3.3).
- Full-history added-path list (`git log --all --diff-filter=A --name-only`) — confirms that no contract, schema, client, gateway or infrastructure artefact has ever existed on any branch.

**Published sections cross-referenced by this section.**

- Section 2.4 (Implementation Considerations) — constraints `C-001`, `C-002`, `C-004`, `C-007` and `C-010`, and assumption `A-002`.
- Section 3.4 (Third-Party Services) — the npm registry as the only endpoint, contacted at install time only; no runtime egress; the absence of identity, monitoring and cloud services (§3.4.1 to §3.4.4).
- Section 3.5 (Databases & Storage) — no store, cache, session store or message broker, and the verified absence of caching headers (§3.5.3).
- Section 3.6 (Development & Deployment) — no containerisation (§3.6.3), no CI/CD (§3.6.4), verified run outcomes (§3.6.5) and the deployment posture (§3.6.6).
- Section 5.1 (High-Level Architecture) — components `CMP-1` to `CMP-7` (§5.1.2.1), boundaries `B-1` to `B-5` (§5.1.1.3), integration patterns and protocols (§5.1.3.2) and the external integration point inventory (§5.1.4).
- Section 5.2 (Component Details) — per-component interfaces behind the ownership attribution in §6.3.4.2, and the absence of middleware and of a body parser (§5.2.3).
- Section 5.3 (Technical Decisions) — architecture decisions `AD-1` to `AD-7`, in particular `AD-5` (loopback bind as the sole access control) and `AD-7` (readiness from `server.once('listening')`).
- Section 5.4 (Cross-Cutting Concerns) — observability (§5.4.1), logging (§5.4.2), error classes `E-1` to `E-14` and recovery procedures `R-1` to `R-4` (§5.4.3), the authentication and authorization posture (§5.4.4), performance and the absence of SLA targets (§5.4.5) and disaster recovery (§5.4.6).
- Sections 6.1 and 6.2 — the single-process topology, scaling and resilience analyses that §6.3 extends to the integration boundary, and the storeless data findings that §6.3.2.4 relies on for the absence of queued or batched work.

**Verification evidence supporting statements in this section.**

- Exhaustive case-insensitive sweep of all four tracked code and configuration files for outbound clients, contract artefacts, routing and gateway terms, authentication and authorization constructs, rate-limiting terms, versioning and caching headers, and messaging, event and scheduling terms — the only matches were `package.json:9` (`"author": "hxu"`), `package.json:3` and the `version` and `lockfileVersion` fields of `package-lock.json`. Every construct recorded as absent is absent from the code, not merely undocumented.
- Live probes against the running process (Node.js `v22.23.5`, `express` 5.3.0 resolved from the local npm cache): `GET /` → `200`, `X-Powered-By: Express`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n`; `GET /good-evening` → `200`, same header set, `Content-Length: 13`, body `Good evening\n`; `HEAD /` → `200` with no `Content-Length` and no body; `OPTIONS /` and `OPTIONS /good-evening` → `200`, `Allow: GET, HEAD`, 9-byte body `GET, HEAD`; `GET /nope` → `404`, 143 bytes; `POST /good-evening` → `404`, 152 bytes; `PUT /` → `404`, 139 bytes; `DELETE /good-evening` → `404`, 154 bytes; `/good-evening/`, `/GOOD-EVENING` and `/?x=1` → `200`.
- Negotiation and authentication probes: requests carrying `Authorization: Bearer abc`, `X-Api-Key: k` and `Accept: application/json` were answered identically to bare requests, no reply carried `WWW-Authenticate` or `Vary`, and no reply carried `ETag` or `Cache-Control`.
- Traffic-control probes: 400 concurrent `GET` requests over 10 kept-alive sockets all returned `200` in 57 ms, with no `429`, no `Retry-After` and no `RateLimit-*` header; stdout remained at its single 41-byte line throughout.
- Versioning probes: `/v1/`, `/v1/good-evening` and `/api/v1/good-evening` returned `404`; `/good-evening?version=2` returned `200` with the ordinary body.
- Startup probes: stdout was exactly `Server running at http://127.0.0.1:3000/` with empty stderr; on a held port the process exited `1` with no readiness line (`E-1`); with `express` unresolvable it exited `1` with no readiness line (`E-2`).
- Runtime behaviour recorded in Sections 3.6.5, 4.1 and 5.4 and reused here: `Keep-Alive: timeout=5`, idle socket teardown about 6.0 s, `408` at about 88.6 s, `431` for a roughly 20 KB header block, listen backlog 511, and a second instance exiting `1` with `EADDRINUSE`.
- The temporary `node_modules/` created for these probes was removed and the process stopped, leaving the checkout byte-identical to its state before verification: `git status` reports only the pre-existing untracked `tech_spec.md` and no tracked file changed.
- No external web source was consulted for this section; every statement rests on the repository and on the verification results recorded above and in the sections listed.


## 6.4 Security Architecture

### 6.4.1 Authentication Framework

#### 6.4.1.1 Applicability Determination and Security Control Matrix

**Detailed Security Architecture is not applicable for this system.** The repository is a single CommonJS module, `server.js` (25 lines), executed as one Node.js process that binds one loopback socket and answers two routes with constant replies (`server.js:1-24`). Its only import is the Express framework (`server.js:1`). No credential, token, session, role, permission, policy, cryptographic key, certificate or audit record exists in any tracked file: a sweep of the four tracked files for the identity, credential, session, token, authorization, cryptographic, hardening, compliance and configuration term groups returned only `"author": "hxu"` at `package.json:9` and the MIT licence field at `package.json:10` and `package-lock.json:10`.

The determination is a consequence of the system's shape rather than a gap in its implementation. Each structural fact below removes the need for a control rather than merely omitting one.

**Table 6.4.1-A — Structural facts that make dedicated security machinery unnecessary.**

| Structural fact | Consequence for security | Evidence |
|---|---|---|
| The listener binds loopback only | Off-host traffic cannot reach the process, so a credential check would protect nothing a remote party can reach | `server.js:3-4`, `server.js:20`; socket `LISTEN 127.0.0.1:3000`; `curl http://100.64.48.16:3000/` exited 7 (refused) |
| Neither handler reads `req` | No request body, header, cookie, query value or path segment enters project code, so there is no parsing, injection, deserialization or traversal surface | `server.js:8-12`, `server.js:14-18` |
| Both responses are literals in the repository's own source | No protected or confidential resource exists, so disclosure cannot depend on a verified identity | `server.js:11` (`Hello, World!\n`, 14 bytes), `server.js:17` (`Good evening\n`, 13 bytes) |
| No store, no session, no mutable state | Nothing exists at rest, nothing is lost on restart, and there is no credential record to verify against | `server.js:1-24`; five `const` bindings; no `fs` import; the process opened no file descriptor during probing |
| No middleware is mounted | `app.use`, `express.json`, `express.urlencoded` and `express.static` appear nowhere, so the framework's body-parsing, cookie and static-file modules are loaded but never invoked | `server.js:1-24`; a `POST` carrying a JSON body returned `404` without being read |
| No configuration surface and no secret material | The repository reads no environment variable and defines no configuration file; the only environment read in the process is the framework's own `NODE_ENV` lookup, which selects error verbosity | `server.js:1-24`; framework default `env` resolved to `development` with `NODE_ENV` unset |

**Table 6.4.1-B — Security control matrix: every requested control domain, its status, and the as-built mechanism in its place.**

| Control domain | Status | As-built mechanism or substitute | Evidence |
|---|---|---|---|
| Network access control | Implemented, kernel-enforced | Bind to `127.0.0.1`; the kernel refuses every non-loopback destination before project code runs | `server.js:3`, `server.js:20`; socket `LISTEN 127.0.0.1:3000`; off-host probe refused |
| Caller authentication | Not implemented | Host-local reachability is the only credential; no principal is established or asserted | `Authorization: Bearer`, `X-Api-Key`, `Cookie` and `Origin` all ignored (verified) |
| Multi-factor authentication | Not applicable | No primary factor exists to strengthen; no challenge is ever issued | No `WWW-Authenticate` header in any reply (verified) |
| Session management | Not implemented | No cookie is set or parsed and no session record exists | `Set-Cookie` never appears; a request carrying `Cookie: sid=abc` was answered identically (verified) |
| Token handling | Not implemented | Presented tokens are accepted and ignored; nothing is parsed and no claim inspected | Bearer, API-key and URL-userinfo probes all returned the baseline `200` (verified) |
| Password policy | Not applicable | No password is issued, stored, verified, hashed or rotated | No `crypto`, `hash`, `salt`, `bcrypt`, `scrypt`, `argon` or `pbkdf` reference in any tracked file |
| Authorization and entitlement | Routing only | The Express router selects a handler by path and method; every other target receives the framework's default `404` | `server.js:8`, `server.js:14`; method and path sweep (verified) |
| Policy enforcement point | Implemented, four in request order | Kernel address filter → runtime framing validation → router → route handlers, which apply no rule | Table 6.4.2-D, Diagram 6.4.4-B |
| Audit logging | Not implemented | One stdout line per process lifetime; nothing per request | `server.js:23`; stdout held one line after the full probe set (verified) |
| Transport confidentiality | Not implemented | Cleartext HTTP/1.1 over loopback; neither `tls` nor `https` is imported and a TLS handshake fails | `openssl s_client`: `wrong version number`, `no peer certificate available` |
| Encryption at rest | Not applicable | Nothing is persisted, so no datum exists at rest | No `fs` import; `/proc/<pid>/fd` held only pipes, sockets and eventfds |
| Key and secret management | Not implemented | No key, certificate, keystore, `.npmrc` or environment read exists in the repository | Term sweep; no configuration file in the checkout |
| Data masking and redaction | Not applicable | No confidential or personal datum is handled; the only caller-supplied value reaching a response is an unmatched path, re-encoded and HTML-escaped | `finalhandler` message construction; path probe (verified) |
| Input validation and sanitization | Not applicable in project code | No body, header, cookie or query value is parsed by project code; routing compares the path and method only | No middleware mounted; body-carrying `POST` never read (verified) |
| Security headers | Partial, framework-supplied | `404` and `OPTIONS` replies carry `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'`; the two `200` route replies carry neither | Response headers of both reply classes (verified) |
| Framework disclosure | Disclosed | Every framework-generated reply carries `X-Powered-By: Express`; nothing disables it | Response headers; `express/lib/application.js:94` enables it |
| Rate limiting and abuse control | Not implemented | Nothing counts requests; no `429` path exists | Section 6.3.1.5; no limiter module in the dependency tree |
| Supply-chain integrity | Not implemented | 68 packages resolve from a declared range with no lockfile entry and no integrity hash for any of them | `package.json:11-13`, `package-lock.json:1-13`; `npm ci` fails |
| Vulnerability management | Not implemented | No CI configuration, no scanner and a `test` script that exits 1 by design | `package.json:7`; no workflow file in the checkout |
| Framework configuration hardening | Left at defaults | `x-powered-by` enabled, `etag` weak, `trust proxy` false, `env` derived from `NODE_ENV` | Framework defaults read at runtime (verified) |

**Table 6.4.1-C — Repository-wide term sweep establishing each absence.**

| Term group | Terms searched across the four tracked files | Result |
|---|---|---|
| Identity and authentication | `identity`, `principal`, `subject`, `authenticat`, `multifactor`, `mfa`, `totp`, `otp`, `nonce`, `challenge`, `www-authenticate`, `realm`, `login`, `logout` | No match |
| Session and token | `session`, `token`, `bearer`, `jwt`, `oauth`, `openid`, `saml`, `cookie`, `csrf` | No match |
| Credential and password | `password`, `passwd`, `credential`, `apikey`, `api key`, `secret` | No match |
| Authorization and audit | `authoriz`, `authoris`, `rbac`, `abac`, `acl`, `role`, `permission`, `privilege`, `policy`, `entitle`, `enforce`, `audit`, `access log`, `request id`, `correlat` | No match |
| Cryptography and keys | `tls`, `ssl`, `https`, `certificate`, `x509`, `pem`, `keystore`, `kms`, `vault`, `encrypt`, `decrypt`, `cipher`, `aes`, `rsa`, `hmac`, `salt`, `hash`, `crypto`, `bcrypt`, `scrypt`, `argon`, `pbkdf` | No match |
| Web hardening | `helmet`, `cors`, `xss`, `injection`, `sanitiz`, `escape`, `validat`, `mask`, `redact`, `rate limit`, `throttle`, `limit`, `x-powered-by`, `proxy`, `trust` | No match |
| Data and compliance | `pii`, `gdpr`, `hipaa`, `pci`, `sox`, `iso`, `compliance`, `retention`, `consent` | No match; only the `licen` stem matched, at `package.json:10` and `package-lock.json:10` |
| Configuration surface | `process.env`, `dotenv`, `config`, `argv`, `env`, `fs` | No match |
| Imports | `require(`, `import `, `from '` | One match: `require('express')` at `server.js:1` |

**Standard security practices that are followed instead.** No dedicated control is implemented, so the security posture rests on practices satisfied by construction or supplied by the host environment.

**Table 6.4.1-D — Standard practice relied upon, how this system satisfies it, and the evidence.**

| Practice | How it is satisfied | Evidence |
|---|---|---|
| Least network exposure | One listener on one loopback address and one port; no other socket is opened and no outbound connection is ever made | `server.js:3-4`, `server.js:20`; socket `LISTEN 127.0.0.1:3000`; off-host probe refused |
| No secrets in version control | No credential, key, certificate or token appears in any tracked file or in the Git history | Term sweep; `git log --all --name-only` |
| Minimal parsing surface | No request body, cookie, query value or header is parsed; routing compares method and path only | No middleware mounted; body-carrying `POST` returned `404` unread |
| No reflection of sensitive values | The only caller-supplied value echoed to a client is an unmatched request target inside a `404` body, percent-encoded by the framework and HTML-escaped | `finalhandler` builds `Cannot <METHOD> <url>` from `encodeUrl` then `escapeHtml`; a `<script>` path came back as `%3Cscript%3E` (verified) |
| Framework defaults kept intact | The application sets no option, mounts no middleware and disables no default, so no hardening was removed and none was added | `server.js:1-24`; default settings read at runtime |
| Dependency review at install time | With the dependency graph no longer empty, the install step is the only point at which third-party code enters the system; the registry is trusted and the tree is unpinned | `package.json:11-13`; `npm ci` failure; 68 resolved packages |
| Host-level operating-system controls | Process isolation, account management, host firewall and filesystem permissions are the only controls outside the process, and they are the operator's responsibility | Assumption `A-003` |
| Change control | `README.md:2` states "Do not touch!"; write access is governed by the Git remote `origin` and the host filesystem, not by the application | `README.md:2` |
| Verification before exposure | Conformance is asserted by the external harness; `npm test` exits 1 by design and is not a security or quality gate | `package.json:7`, constraint `C-004` |

**Divergence from the published baseline.** Two as-built facts recorded elsewhere in this specification no longer describe the checkout, and each changes the security position recorded above.

| Published position | What the checkout now contains | Security consequence |
|---|---|---|
| Decision `AD-6` (Section 5.3.6) and constraint `C-002` (Section 2.4.6): an empty dependency graph and the standard-library `http` module only | `package.json:11-13` declares `express ^5.0.0` and `server.js:1` requires it, while `package-lock.json:1-13` was not regenerated and still resolves only the root package. `npm ci` fails with `EUSAGE` and `Missing: express@5.3.0 from lock file`; `node server.js` in the clean checkout fails with `MODULE_NOT_FOUND` and exit status 1 | 68 third-party packages execute in the process; the installed version floats across the whole `5.x` range; no lockfile hash binds what is installed; the checkout cannot start until the registry is reached |
| Sections 6.3.1.3 and 6.3.1.4: `DELETE`, `PUT` and `PATCH` receive the same `200` as `GET`, so verb and path carry no authority | The router matches method and path: `GET` and `HEAD` on `/` and `/good-evening` return `200`; `POST`, `PUT`, `DELETE`, `PATCH`, `TRACE` and `PROPFIND` on those paths, and every method on any other path, return the framework's `404` | The request target and verb now select the outcome; the coarse filter is routing, not authorization, and it discloses the route table through `Allow: GET, HEAD` on `OPTIONS` |

The network control itself is unchanged: both `hostname` and `port` are still literals, the socket is still bound to `127.0.0.1:3000`, and decision `AD-5` — the loopback bind as the sole network control — still holds. Lawful callers are still only host-local processes (assumption `A-003`).

**Residual risk, stated plainly.** There is one network control and no defence in depth. Any process that can execute code on the same host, or that shares its network namespace, reaches both routes without challenge, can read the source and predict each response byte for byte, and leaves no record of having done so. Three consequences follow for any future change. Widening the bind beyond loopback would expose an unauthenticated cleartext endpoint that advertises its framework on every reply. Adding credential verification would require reading request data, which the handlers now never do, plus a hashing implementation and a credential store — the first is available from the framework already in the tree, while the store is not. Leaving the lockfile unregenerated leaves the install step unauditable, so the exact code that runs is not recorded anywhere in the repository.

#### 6.4.1.2 Identity Management

No identity management exists: no identity provider, no directory, no principal concept, no account store, no service identity and no per-request identifier. `server.js:8` and `server.js:14` accept a `(req, res)` pair for each route and read no property of `req`, so no caller attribute is available to any code path.

**Table 6.4.1-E — Identity element, presence, and the as-built position.**

| Identity element | Present | As-built position |
|---|---|---|
| Identity provider, directory or federation | No | No issuer, client identifier, discovery URL or outbound call exists in any file |
| Principal or subject representation | No | No variable, header, context or property carries a caller identity; `req` is never consulted |
| User, account or credential store | No | No store of any kind; the process opened no file descriptor during probing |
| Service identity outward (certificate or client credential) | No | The process authenticates to nothing, because it never initiates communication (decision `AD-2`) |
| Per-request identifier or correlation attribute | No | No request log, trace identifier or header echo; the only output is one startup line |
| Role or group membership | No | No role, group, tenant or team concept exists (Section 6.4.2.1) |
| Author or ownership metadata | Yes, build-time only | `package.json:9` records `"author": "hxu"` and the Git history records commit authors; the manifest is never read at runtime |
| Framework identity disclosure | Yes, per reply | `X-Powered-By: Express` is sent on every framework-generated reply, disclosing the framework without identifying the caller |

**What the system does with a credential-shaped value in the request target.** An absolute-form request line carrying credentials — `GET http://user:pass@127.0.0.1:3000/ HTTP/1.1` — was accepted and served the baseline `200` greeting. The userinfo was neither extracted, stored nor logged: the target reaches the router as a path to match and, for an unmatched target, appears percent-encoded in the `404` body.

**Who authenticates, and where.** The only authentication events in this system's life happen outside it: a Git credential is presented to the remote `origin` when the repository is cloned or pushed, and an operating-system account governs whether a process may run on the host. Neither the repository nor the running process participates in those checks, records them, or can constrain them. Liveness of the endpoint therefore identifies a caller only as "some principal with host-local access" (assumption `A-003`).

#### 6.4.1.3 Multi-Factor Authentication

Multi-factor authentication is not applicable: there is no first factor to strengthen. The service issues no challenge, presents no login surface and holds no factor of any class, so no second factor could be demanded or verified. The reply to a request carrying no credential is byte-identical to the reply to one carrying a fabricated one.

**Table 6.4.1-F — Authentication factor class, presence, and where the equivalent control would have to live.**

| Factor class | Present in this system | As-built position |
|---|---|---|
| Knowledge factor (password, PIN) | No | No credential input exists; no field of any request is read |
| Possession factor (TOTP, OTP, hardware token, push) | No | No shared secret, seed or device registration exists, and no time-based code is computed |
| Inherence factor (biometric) | No | No capture, comparison or template store exists |
| WebAuthn or passkey | No | No origin registration, challenge or attestation; no browser client participates |
| Client certificate (mutual TLS) | No | No TLS listener exists, so no client certificate can be requested or verified |
| Step-up challenge | No | No `WWW-Authenticate` header is ever emitted and no `401` path exists in the framework's reply to these routes |

The only factor in the request path belongs to the host operating system: its login gates whether a process may run on the host at all. That control is real and appropriate, and it is entirely the operator's — the service can neither require it, observe it, nor distinguish a caller who satisfied it from one sharing the host under the same account.

#### 6.4.1.4 Session Management

No session management exists. The process is stateless per request, sets no cookie, stores no session record, issues no session identifier and defines no idle or absolute timeout.

**Table 6.4.1-G — Session element, presence, and the evidence for its absence.**

| Session element | Present | Evidence |
|---|---|---|
| Session identifier issuance | No | No `Set-Cookie` appears in any reply, including replies to credential-bearing requests |
| Cookie parsing or consumption | No | The framework loads `cookie` and `cookie-signature` at startup but no cookie parser is mounted; a request bearing `Cookie: sid=abc` produced the same header set and body as one bearing none |
| Server-side session store | No | No store, no `fs` access and no in-memory map; the module holds five `const` bindings |
| Login or logout endpoint | No | Two `GET` routes exist and neither reads the request; no authentication route is defined |
| Idle or absolute session timeout | No | No session exists to expire; the only timer in play is the runtime's socket idle budget |
| Session rotation, fixation or revocation | No | Nothing to rotate or revoke; a restart drops no session state because none is held |
| Ambient credential exposed to cross-site abuse | No | No cookie is ever set, so a browser has no credential to attach to a third-party request |

**What occupies the continuity role.** The sole continuity across requests is the TCP connection itself: the runtime keeps it alive and advertises `Keep-Alive: timeout=5`, closing an idle socket after about five seconds (verified). That connection carries no identity, grants no additional entitlement and cannot be escalated — a reused socket and a fresh socket receive identical treatment. Consequently the classic session-borne attack classes have nothing to act on: session fixation requires an identifier, session hijacking requires a cookie or token in flight, and cross-site request forgery requires an ambient credential that a browser would attach automatically.

#### 6.4.1.5 Token Handling

No token is issued, accepted, validated, refreshed or revoked, and no token-handling code exists. Token handling would require reading a request header, and neither route handler does; and while the framework in the tree does contain credential-adjacent modules (`cookie-signature`, `cookie`, `body-parser`), none is reachable from either route, because no middleware is mounted and both handlers end the response directly with `res.end`.

**Table 6.4.1-H — Token class, presence, and the observed treatment of a presented token.**

| Token class | Present | Observed treatment |
|---|---|---|
| Bearer token or JWT | No | `Authorization: Bearer abc.def.ghi` returned the baseline `200` with an unchanged header set and the 14-byte body; nothing was parsed and no claim was inspected |
| API key | No | `X-Api-Key: secret123` was treated identically; no key store or comparison exists |
| OAuth 2.0 access or refresh token | No | No authorization endpoint, token endpoint, client registration, redirect URI or discovery document exists in any file |
| SAML assertion | No | No XML parsing, signature verification or metadata document |
| Signed request or HMAC digest | No | No shared secret exists and no digest is computed; no `hmac` reference appears in the repository |
| Nonce or replay window | No | Nothing is retained between requests, so no nonce cache or replay ledger can exist; a repeated request is served identically at any time |
| CSRF token | No | No form, no cookie and no browser client, so there is no ambient authority to protect |
| Client certificate or mutual TLS | No | No TLS listener exists; `openssl s_client` reported `wrong version number` and `no peer certificate available` |
| URL userinfo (`user:pass@host`) | No | An absolute-form target carrying credentials was accepted and served `200`; the userinfo was never read |

**Challenge surface.** A presented token presumes a challenge to present it against. The service emits no `WWW-Authenticate`, no `401` and no `403`. The negative outcomes available to a caller are a refused TCP connection, the framework's `404` for an unmatched method or path, and the runtime's protocol rejections (`400`, `431`). Any credential a consumer holds belongs to the consuming harness and never reaches this process in a form the process acts on — the position recorded in Section 6.3.1.3 for the integration surface.

#### 6.4.1.6 Password Policies

No password policy exists because no password exists: the system issues, stores, verifies, hashes and rotates no credential. Every element of a conventional password policy is recorded as not applicable, with the basis drawn from that absence.

**Table 6.4.1-I — Password policy element, status, and the basis.**

| Policy element | Status | Basis |
|---|---|---|
| Minimum length, complexity and character rules | Not applicable | No password is accepted as input; no field of any request is read |
| History and reuse prevention | Not applicable | No credential store exists in which history could be kept |
| Expiry, rotation and forced change | Not applicable | Nothing to expire; no account lifecycle exists |
| Failed-attempt throttling and lockout | Not applicable | No verification to fail, and nothing counts requests (Section 6.3.1.5) |
| Secure reset and recovery flow | Not applicable | No recovery channel, notification path or contact data exists |
| Storage protection (hashing, salt, work factor) | Not applicable | No credential is persisted; no `hash`, `salt`, `bcrypt`, `scrypt`, `argon` or `pbkdf` call exists in the repository |
| Breach-list or strength screening | Not applicable | No credential is set by any party |
| Signing secret for framework cookies | Not applicable | `cookie-signature` is loaded at startup but never called, because both handlers end the response with `res.end` rather than the framework's `res.send`, so no cookie is signed and no secret is required |

**Two consequences for any future change.** First, the only credential policy in the request path belongs to the host operating system: how a caller authenticates to the host determines whether the process may be reached at all, and that policy is the operator's to set (assumption `A-003`). Second, adding password handling is no longer a matter of introducing a dependency for the first time — the framework in the tree already supplies body parsing, cookie handling and routing — but it would still require mounting that middleware, implementing credential storage, and superseding the baseline the README declares unmodifiable (`README.md:2`, assumption `A-005`).



### 6.4.2 Authorization System

No authorization system exists in this repository: there is no role model, no permission store, no resource catalogue, no policy document, no policy decision point and no access decision recorded anywhere. Two gates still decide each request before either route handler runs. The host kernel decides whether the caller may reach `127.0.0.1:3000` at all, and the Express router decides whether the requested method and path match one of the two defined routes. Neither gate knows anything about the caller's identity, and the handlers behind them apply no rule. Sub-sections 6.4.2.1 to 6.4.2.5 record each requested authorization area against those as-built gates.

#### 6.4.2.1 Role-Based Access Control

No role-based access control exists. No role is defined, named, assigned, inherited or checked; no role hierarchy exists; and no caller attribute from which a role could be derived is read. With two routes that both return public literals, there is no privileged action for a role to distinguish.

**Table 6.4.2-A — RBAC element, presence, and the as-built substitute.**

| RBAC element | Present | As-built substitute or bound |
|---|---|---|
| Role definitions and role catalogue | No | No identifier, string or constant names a role; the module's bindings are `express`, `hostname`, `port`, `app` and `server` |
| Role assignment or mapping from a caller | No | No caller attribute is read, so no assignment could be evaluated (`server.js:8-12`, `server.js:14-18`) |
| Role hierarchy or inheritance | No | No roles exist to relate; no permission union or delegation logic exists |
| Privileged versus unprivileged caller | No | Every caller that reaches a defined route is served identically, whatever credential it presents |
| Method authority | Partial, at the router | Only `GET` and `HEAD` match a defined route; `POST`, `PUT`, `DELETE`, `PATCH`, `TRACE` and `PROPFIND` return the framework's `404` on the same paths (verified) |
| Path authority | Partial, at the router | `/` and `/good-evening` return `200`; every other path, including `/admin/users/42`, returns `404` (verified) |
| Role-based audit of access | No | No access record of any kind is written (Section 6.4.2.5) |

**The two implicit classes of caller.** Drawing a role model from the code yields exactly two classes: a process that can open a loopback connection and requests one of the two routes with `GET` or `HEAD`, and a process that can open a loopback connection and requests anything else. The first receives a greeting, the second the framework's `404`. Both classes are open to any host-local process, neither is authenticated, and the distinction turns on the request the caller chose rather than on who the caller is — which is why it is route selection rather than access control. Everything a consumer might want to distinguish — which harness, which test, which environment — is invisible at this boundary; that information exists only inside the consuming harness, so per-caller policy belongs there.

#### 6.4.2.2 Permission Management

No permission management exists in the runtime: no grant, revocation, delegation, ownership, scope or entitlement record, no administrative interface and no configuration surface through which a permission could be expressed. No `process.env` read, no configuration file and no option object exists in the repository to carry a policy setting — the framework's own defaults are the only configuration in force.

**Table 6.4.2-B — Permission surface, mechanism, and where it is actually enforced.**

| Permission surface | Mechanism | Enforced by | Evidence |
|---|---|---|---|
| Runtime entitlement to call a route | Loopback reachability; no grant to issue or revoke | Host kernel, at the socket | `server.js:3`, `server.js:20`; off-host probe refused |
| Which response a caller receives | Method and path matching against the two defined routes | Express router, in the process | `server.js:8`, `server.js:14`; method and path sweep (verified) |
| Announcing the routes to a caller | `OPTIONS` on a defined route answers `200` with `Allow: GET, HEAD` | Express router | `Allow: GET, HEAD` in the `OPTIONS` reply (verified) |
| Changing the response contract or coordinates | Write access to the source files | Host filesystem permissions, on the operator's host | `server.js:1-24`, checkout permissions |
| Choosing which third-party code runs | Ability to install from the registry and to commit a lockfile | Operator and Git remote; no lockfile hash binds what is installed | `package.json:11-13`, `package-lock.json:1-13`, `npm ci` failure |
| Publishing a change to the codebase | Push access to the Git remote `origin` (`https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git`) | The Git host's authentication and authorization, outside this repository | `git remote -v` |
| Declaring the repository off-limits to modification | A written instruction, not a technical control: "Do not touch!" | Human compliance with `README.md:2` | `README.md:2` |

**The reading that matters for a reviewer.** Every permission that exists in this system's life is a repository, operating-system or registry permission held by a human or a supervisor, and none of them is enforced by the running process. The router's method and path rule is the only per-request decision in code, and it grants or withholds one of two public literals without reference to any caller attribute. Nothing in `server.js` can grant, withhold or even observe a caller's entitlement.

#### 6.4.2.3 Resource Authorization

No resource authorization exists. The system exposes two outcomes — status `200`, media type `text/plain`, and a body that is a literal in its own source — and both are public by design: any party able to read the repository already knows them in full.

**Table 6.4.2-C — Resource, authorization rule, and the evidence that no rule is applied.**

| Resource | Authorization rule applied | Evidence |
|---|---|---|
| The greeting at `/` | None beyond routing: served to every caller that reaches the socket with `GET` or `HEAD` | `server.js:8-12`; verified with no credential, with fabricated credentials, and with a traversal-shaped target |
| The greeting at `/good-evening` | None beyond routing | `server.js:14-18`; verified |
| A request target that matches no route | No rule of disclosure or exclusion: the framework answers `404` and repeats the target in an HTML body, percent-encoded and HTML-escaped | `finalhandler` message construction; `<script>` path echoed as `%3Cscript%3E` (verified) |
| Stored data | Not applicable: no store exists, so there is no object to own or protect | No `fs` import; the process opened no file descriptor during probing |
| Configuration or secret | Not applicable: none exists to protect | Term sweep returned no secret, key or `process.env` match |
| A tenant or namespace boundary | Not applicable: one process, one listener, one route table, no tenancy concept | `server.js:3-4`, `server.js:20`; single `LISTEN` socket |

**Data classification that follows.** The only data the system holds or emits is a public constant with no personal, confidential or regulated content, and no input is retained in any form. Nothing whose disclosure could constitute a breach exists, which is why the absence of resource authorization is coherent rather than negligent; Section 6.4.3.3 states the same finding as a masking determination.

#### 6.4.2.4 Policy Enforcement Points

Four points in the request path can refuse or redirect a request, and only the first two apply a rule that is independent of the request's content. The third selects between two handlers, and the fourth applies nothing.

**Table 6.4.2-D — Every policy enforcement point in request order.**

| Enforcement point | Layer | Rule applied | Evidence |
|---|---|---|---|
| PEP-1 — address filter | Host kernel, at connect | The destination must be a loopback address; a non-loopback destination is refused before the process is involved | `server.js:3`; request to `100.64.48.16:3000` exited 7 (refused) |
| PEP-2 — framing validation | Node.js runtime and bundled `llhttp` | The request line and header block must be well formed and within the 16 KB header budget; otherwise `400`, `431` or `408` with `Connection: close`, and the framework never runs | `BADREQUESTLINE` returned `400`; a 20 KB header returned `431` (verified) |
| PEP-3 — router | Express router | Method and path must match one of the two defined routes; a match dispatches to its handler, anything else falls through to the framework's `404` | `server.js:8`, `server.js:14`; method and path sweep (verified) |
| PEP-4 — route handlers | `server.js:8-12`, `server.js:14-18` | No rule: each handler writes three literals and reads no property of `req` | `server.js:8-18` |
| Operator control | Outside the process | Whether the process runs at all, who may modify the source, and which packages are installed | `README.md:2`, assumption `A-003` |

**Note on the identifier set.** Section 10.2.5 maps `PEP-1` to the kernel address filter, `PEP-2` to framing validation and `PEP-3` to the handler — a reading taken when the module used the runtime's own `http` server and had no router. The router that Express adds is a third decision point in the request path, so it is recorded here as `PEP-3` and the handler, which remains the last point and still applies no rule, is recorded as `PEP-4`.

**Denial behaviour at each enforcement point.**

**Table 6.4.2-E — How denial surfaces, and what a caller can conclude from it.**

| Condition | Observed outcome | What the caller can distinguish |
|---|---|---|
| Off-host or non-loopback destination | Connection refused by the kernel; no response of any kind | Nothing: refusal is indistinguishable from "the process is not running" |
| Unmatched method or path | `404` with an HTML body naming the method and the target, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'` and `X-Powered-By: Express` | The absence of the route, and by implication the shape of the two routes that do exist — the framework's reply is a route table signal |
| `OPTIONS` on a defined route | `200` with `Allow: GET, HEAD` and the body `GET, HEAD` | The methods the route accepts, disclosed to any caller that can reach the socket |
| Unauthenticated caller | Not challenged: no `401`, no `403`, no `WWW-Authenticate` | Nothing: the caller is never asked who it is |
| Malformed request framing | `400`, `431` or `408` from the runtime, with `Connection: close` and an empty body; no `X-Powered-By` header | The protocol defect, but no identity, no policy identifier and no correlation handle |

**The architectural point.** Access control in this system is a property of placement, not of code: PEP-1 is enforced by the kernel at the socket and holds only while the bind address stays at `127.0.0.1` (decision `AD-5`) and the consumer remains co-located (assumption `A-003`). PEP-3 is the only per-request rule in the process, and it distinguishes requests rather than callers. Diagram 6.4.4-B traces the flow that results, and Diagram 6.4.4-C places each enforcement point in its zone.

#### 6.4.2.5 Audit Logging

No audit logging exists. The process writes one line to stdout per lifetime, inside the `listening` callback, and nothing per request: no access record, no actor, no outcome, no timestamp, no request identifier and no security event. There is no logger dependency, no log level, no structured format and no destination other than the console.

**Table 6.4.2-F — Audit element, presence, and the evidence for its absence.**

| Audit element | Present | Evidence |
|---|---|---|
| Access log record (who called, what, when, with what outcome) | No | `stdout` held exactly one line after the full probe set: both routes, credential-bearing requests, a traversal-shaped target, six unmatched methods, an `OPTIONS` request, a TLS handshake and an off-host attempt |
| Authentication or authorization event record | No | No authentication or authorization decision is taken in project code, so there is no event to record |
| Denial or security-rejection record | No | Framework `404` replies and runtime `400`, `431` and `408` rejections reach the caller and leave no record in the process |
| Error log | No | `stdout` one line, `stderr` zero bytes across the whole probe set; a bind conflict writes the runtime's stack trace to stderr and exits 1, and the framework's own error logger writes to stderr only if an error reaches it |
| Log level, timestamp and structured format | No | One free-form `console.log` interpolation of the two coordinate constants (`server.js:23`) |
| Immutable or external log sink | No | Nothing leaves the process except one line on the inherited stdout stream; no file, syslog or agent exists |
| Correlation or trace identifier | No | No header is echoed and no identifier generated; successive restarts cannot be correlated from the process's own output |

**What the single line does and does not establish.** The readiness line is trustworthy as a statement that the bind succeeded, because it is emitted from the `listening` event once (`server.js:22-24`); it discloses only the coordinates `127.0.0.1` and `3000` and contains no credential, no environment value and no request data. It is therefore safe from an information-disclosure perspective and useless from an accountability perspective: it cannot show that any request was served, and it cannot show that one was refused.

**Where the accountability burden falls.** With no record produced inside the service, any audit obligation must be met by the caller or by the host. The consuming harness knows which requests it sent and when; the operator knows when the process started and exited; a host-level supervisor or network monitor could in principle observe the loopback socket. Section 5.4.1 and Section 5.4.2 record the same conclusion for observability and logging generally, and Section 6.4.3.5 records its consequence for compliance.



### 6.4.3 Data Protection

No data protection mechanism exists in this system: no encryption in transit, none at rest, no key or secret management, no masking rule, no security header on the two routes that serve content, and no compliance control. The absence is consistent with the data the system handles — nothing arrives that project code reads, nothing is stored, and the only data emitted are two literals published in the repository's own source. Sub-sections 6.4.3.1 to 6.4.3.5 record each requested area against that as-built position.

#### 6.4.3.1 Encryption Standards

No cryptographic operation is performed by project code. The only import in the repository is `express` at `server.js:1`; `crypto`, `tls`, `https`, `net` and `fs` are not imported, no algorithm is named, no key or certificate is loaded, and no hashing, encryption, decryption, signing or key-derivation call exists. The runtime's `crypto` module is present in the process — Node.js loads it at bootstrap even for an empty script — and the framework loads `cookie-signature`, which depends on it, but neither the routes nor any mounted middleware invoke a cryptographic function: both handlers end their responses with `res.end`, so no cookie is signed and no digest is computed. There is therefore no cipher suite, TLS version, key length or cryptographic library version to document; the correct statement of the standard in force is that none is applied.

**Table 6.4.3-A — Data state, protection applied, and the evidence.**

| Data state | Protection | Evidence |
|---|---|---|
| In transit | None: cleartext HTTP/1.1 over the loopback interface | `server.js:3-4`, `server.js:20`; `curl -k https://127.0.0.1:3000/` exited 35; `openssl s_client` reported `ssl3_get_record:wrong version number` and `no peer certificate available` |
| At rest | Not applicable: no data is persisted, so no encrypted or unencrypted store exists | No `fs` import; `/proc/<pid>/fd` held only pipes, sockets and eventfds during probing |
| In use | None: both responses are module-source string literals held in process memory as plain text | `server.js:11`, `server.js:17` |
| Request data | None: request bodies, headers and cookies are never read, so they are never protected, stored or logged | `server.js:8-18`; a `POST` carrying a JSON body returned `404` without being read |
| Backups, archives, replicas, caches | Not applicable: none exists, so no encryption applies to any secondary copy | Decision `AD-3`, decision `AD-4` |
| Credentials or secrets | None exist to encrypt | Term sweep returned no secret, key, certificate or `process.env` match |

**Why cleartext is defensible here.** The transport choice is coupled to the placement decision. Traffic on `127.0.0.1` never traverses a network segment: the host kernel copies it between two sockets in the same host, so there is no path on which a passive observer could capture it and no remote party that could reach the listener in the first place. That reasoning is decision `AD-5` and is restated in Section 5.3.5. It holds only while the bind stays at loopback: widening the address would turn the same endpoint into an unauthenticated cleartext service on a shared network, and the repository holds no certificate, key or TLS configuration with which to change that.

**Table 6.4.3-B — Cryptographic facility, presence, and the as-built position.**

| Facility | Present | As-built position |
|---|---|---|
| TLS termination or an HTTPS listener | No | The framework's `app.listen` creates a cleartext listener; no server certificate, private key, CA bundle or SNI configuration exists in any tracked file |
| Cipher suite or protocol version selection | No | Nothing to negotiate: no TLS context is created, and a TLS handshake against the port fails at the first record |
| Hashing or key derivation | No | No credential is stored, so no work factor, salt or digest exists; no `hash`, `salt`, `bcrypt`, `scrypt`, `argon` or `pbkdf` reference appears |
| Digital signature or HMAC verification | No | No shared secret and no verification path; nothing validates the origin of a request |
| Randomness for keys, tokens or nonces | No | No key, token, nonce or identifier is generated by project code |
| Certificate or key lifecycle tooling | No | No certificate file, keystore, trust store, renewal job or rotation script exists |
| Dependency integrity verification | No | No lockfile hash binds any of the 68 installed packages; `npm ci` cannot run because the lockfile is out of sync |

#### 6.4.3.2 Key Management

No key management exists because no key, certificate or secret material exists. No private key, public key, certificate, keystore, trust store, API credential, password or token appears in any tracked file or in the Git history.

**Table 6.4.3-C — Key-management function, presence, and the evidence.**

| Key-management function | Present | Evidence |
|---|---|---|
| Key or certificate generation | No | No `crypto` import, no certificate file, no certificate authority reference |
| Storage (keystore, KMS, vault, HSM) | No | No SDK, endpoint, client or keystore path; nothing in the repository names a store |
| Access control over keys | No | No key exists to control; no ACL, policy or role is defined (Section 6.4.2) |
| Rotation, revocation and expiry | No | No key, certificate or credential has a lifetime; nothing can expire or be revoked |
| Secret injection from the environment | No | The repository reads no environment variable; no `.env`, config file or argument parser exists. The only environment read in the process is the framework's `NODE_ENV` lookup, which selects error verbosity rather than any secret |
| Public-key infrastructure or trust chain | No | No issuer, CA, chain, pinning or trust anchor appears in any file |
| Registry credentials for the dependency install | Outside the repository | No `.npmrc` is committed, so any registry credential comes from the operator's user-level npm configuration; the install is the only step that presents one |
| Framework secrets that are not used | None required | `cookie-signature` is loaded but never called, so no signing secret is needed for the current code paths |

**What the dependency tree changes about key management.** With `express ^5.0.0` declared and not locked, the install step resolves 68 packages from the configured registry against a version range rather than a pinned tree. No `integrity` hash for any of them exists in `package-lock.json`, so the repository cannot verify that the code it runs is the code it expects: the trust anchor is the registry itself and whatever the operator's environment resolves on the day of installation. This is a change in posture from the position recorded in Section 6.4.3.2 of the pre-Express baseline, where an empty dependency graph eliminated the question; `npm audit` reported no known vulnerabilities in the resolved tree on 2026-12-29, but nothing in the repository runs that check and no gate would fail on a future finding (`C-004`).

#### 6.4.3.3 Data Masking Rules

No masking, redaction, tokenization, pseudonymization, generalization, truncation or field-level suppression exists. There is nothing to mask: the only data the process emits from its routes are the public literals `Hello, World!\n` and `Good evening\n`, both disclosed in the repository itself, and the process reads no field of any request.

**Table 6.4.3-D — Data classification of everything the system handles, and the masking consequence.**

| Data class | Present | Classification and masking consequence |
|---|---|---|
| Personal or personal-identifying data | No | No name, address, contact, device, location or identifier is received, stored or emitted; no field is read from a request |
| Financial, payment or health data | No | No such datum is transmitted, processed, persisted or derived |
| Authentication data (passwords, tokens, secrets) | No | No credential is accepted, issued, stored or logged (Sections 6.4.1.5 and 6.4.1.6) |
| Confidential business data | No | The only payloads are public constants whose full content appears at `server.js:11` and `server.js:17` |
| Operational or infrastructure data | Minimal, non-sensitive | The startup line discloses only `127.0.0.1` and `3000` (`server.js:23`); the `Date` header discloses the host clock; `X-Powered-By` discloses the framework name and nothing about version, host or environment |
| Request data supplied by a caller | Reflected in one place only | An unmatched method and target are repeated in the framework's `404` HTML body, percent-encoded and HTML-escaped; nothing else a caller sends appears in any reply |

**Three properties stand in for masking controls.**

First, non-reflection on the two routes. Because neither handler reads `req`, no caller-supplied value can appear in a `200` response or in any header, so there is no reflection, cross-site scripting or header-injection surface there. A request whose target carried `%00`, a quote and a script tag returned the baseline greeting unchanged (verified).

Second, the framework's own encoding on the `404`. The single path on which caller-supplied data reaches a response is the unmatched-target message the framework builds as `Cannot <METHOD> <target>`; the target is percent-encoded before it is inserted and the whole message is then HTML-escaped, so a `<script>` path returned as `%3Cscript%3E` in the body (verified). That reply also carries `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`, which the `200` route replies do not.

Third, data minimisation by construction. The process consumes nothing from the caller and stores nothing, which is the strongest form of the minimisation principle: there is no collection to justify, no retention period to enforce and no deletion procedure to implement.

#### 6.4.3.4 Secure Communication

All communication in this system is unencrypted HTTP/1.1 over the loopback interface, and the security of the channel rests entirely on host-local isolation rather than on any protocol protection.

**Table 6.4.3-E — Communication channel, protection, and the evidence.**

| Channel | Protection | Evidence |
|---|---|---|
| Consumer to endpoint, `127.0.0.1:3000` | Network-path isolation only: the kernel keeps loopback traffic inside the host; no TLS, no authentication, no integrity tag | `server.js:3-4`, `server.js:20`; `LISTEN 127.0.0.1:3000`; TLS handshake fails (verified) |
| Endpoint to any off-host destination | Not applicable: no outbound connection exists — no `https`, `net`, `tls`, `dns` or `dgram` import and no destination literal | `server.js:1`, decision `AD-2` |
| Process to operator, stdout | Host-local stream inherited from the parent process; one startup line only | `server.js:23` |
| Process to any external service, broker or store | Not applicable: none is called or configured | Section 3.4.1, Section 6.3.3.1 |
| Install-time channel to the package registry | The only off-host communication in the system's life, and it carries no integrity verification | `package.json:11-13`; `npm ci` failure; 68 resolved packages |

**Table 6.4.3-F — Transport hardening control, presence, and the exposure if the bind were ever widened.**

| Control | Present | Exposure if the bind were widened beyond loopback |
|---|---|---|
| TLS and HSTS | No | Traffic would be readable and modifiable in flight, with no server identity offered to the client |
| `X-Content-Type-Options`, CSP, `Referrer-Policy`, `Permissions-Policy` | Partial | `nosniff` and `default-src 'none'` accompany the framework's `404` and `OPTIONS` replies only; the two `200` route replies carry neither, and no `Referrer-Policy` or `Permissions-Policy` is emitted anywhere |
| `X-Powered-By` | Yes, unavoidably | Every framework reply names the framework; nothing in the repository disables the header, so fingerprinting is the default posture |
| CORS configuration | No | An `OPTIONS` request carrying `Origin` and `Access-Control-Request-Method` received `200`, `Allow: GET, HEAD` and no `Access-Control-Allow-Origin` header (verified) — a browser would read the reply as cross-origin, which is the restrictive outcome by default, not an exposure |
| Cache control headers | No | No `Cache-Control`, `ETag` or `Vary` is emitted on either route (verified); the framework's weak `etag` default is inert because both handlers end the response with `res.end`, which bypasses the framework's ETag generation |
| Rate limiting or intrusion detection at the edge | No | Every request would be served at whatever rate the single event loop allowed (Section 6.3.1.5) |
| Forwarded-identity trust | Not honoured | `trust proxy` is unset, so `X-Forwarded-For`, `X-Forwarded-Proto` and `Forwarded` are ignored and never echoed (verified); no intermediary could assert identity to this service |

**Trust boundary in one sentence.** The only trust boundary in the system is the loopback interface on the host: everything that can open a socket to it is treated alike, and everything that cannot is refused by the kernel rather than by any code in this repository. Diagram 6.4.4-C places that boundary and its zones.

#### 6.4.3.5 Compliance Controls

No compliance control is implemented, and no compliance obligation is triggered by the data this system handles. The determination rests on evidence rather than assumption: the repository contains no personal, financial, health or credential data, reads no request data, persists nothing, issues no credential, records no access and sets no cookie.

**Table 6.4.3-G — Regulated data class, whether present, and the basis for the determination.**

| Regulated data class | Present | Basis |
|---|---|---|
| Personal data (identifiers, contact, device or location data) | No | No field of any request is read and no datum is stored |
| Financial, cardholder or payment data | No | No such datum is transmitted, processed or persisted |
| Health or clinical data | No | No such datum exists in any code path |
| Authentication data or secrets | No | No credential, token, key or certificate exists (Sections 6.4.1.5 and 6.4.3.2) |
| Access or audit records | No | Nothing is recorded per request (Section 6.4.2.5) |
| Regulated infrastructure or configuration data | No | No configuration surface and no environment read exists in the repository |

**What the absence of controls means for an audit.** A regime that requires encryption in transit, access logging, least-privilege access control, retention limits or breach notification would find no implemented control to test here. The compensating facts are that no regulated data is present to protect, and that the single network control is kernel-enforced and verifiable: an off-host request is refused (verified), and the socket is observably bound to `127.0.0.1` rather than to a wildcard address.

**Table 6.4.3-H — Control objective an audit would test, status here, and the basis.**

| Control objective | Status | Basis |
|---|---|---|
| Encryption in transit | Not implemented | Cleartext HTTP on loopback; justified only by host-local placement (`AD-5`) |
| Encryption at rest | Not applicable | No store and no file written |
| Access control and least privilege | Partially satisfied | Kernel loopback filter plus the router's method-and-path rule; no per-caller privilege exists to minimise |
| Access logging and accountability | Not implemented | One startup line only; no request, denial or error record (Section 6.4.2.5) |
| Data minimisation and retention limits | Satisfied by construction | Nothing is collected and nothing retained |
| Secret and key hygiene | Satisfied by construction | No secret or key exists in any tracked file or in the Git history |
| Supply-chain integrity | Not satisfied | 68 packages installed from an unlocked range, with no integrity hash and no scanner in any gate; `npm ci` cannot reproduce the tree |
| Change control and segregation of duties | Operator-side only | `README.md:2` "Do not touch!"; write access governed by the Git remote and the host filesystem; no CI configuration in the repository |
| Vulnerability and patch management | Not implemented | No CI, no scanner and no test suite (`npm test` exits 1 by design); the runtime line is unpinned (`C-007`) and the framework range floats across `5.x` |

**Licensing and third-party obligations.** The repository declares the MIT licence at `package.json:10` and repeats it in the lockfile record at `package-lock.json:10`; no `LICENSE` file, notice or attribution file exists in the checkout. Since the dependency graph now contains third-party code — express 5.3.0 and 67 further packages, with express itself MIT-licensed — redistribution would carry attribution obligations that nothing in the repository records.

**Scope limitation.** Compliance of the enclosing host and of the consuming harness — operating-system hardening, account management, host firewall policy, monitoring and audit retention — lies outside this repository and outside what the tracked files can establish. What this section can state with evidence is that nothing in this system requires a control the repository does not provide, and that nothing it emits constitutes regulated data.



### 6.4.4 Security Architecture Diagrams

Three diagrams are required for this section. Each is drawn from the as-built system: the authentication flow shows where an identity assertion would occur and does not, the authorization flow shows that admission is decided by reachability and route matching alone, and the zone diagram shows that the loopback interface is the only trust boundary and that no perimeter control exists beyond it.

#### 6.4.4.1 Authentication Flow Diagram

**Diagram 6.4.4-A — Authentication flow: the gates a request passes, and the point at which no credential is ever requested.**

```mermaid
flowchart TB
    Start(["Caller opens a TCP connection to 127.0.0.1:3000"]) --> Gate{"PEP-1 kernel check<br/>is the destination address loopback?"}
    Gate -->|"no - off-host or another namespace"| Refused["Connection refused<br/>project code never runs; no 401 and no 403 exists"]
    Gate -->|"yes"| Framing["PEP-2 llhttp parses the request<br/>400, 431 or 408 if the framing is invalid"]
    Framing --> Route{"PEP-3 router<br/>does the method and path match a defined route?"}
    Route -->|"no - any other path or method"| NotFound["404 from the framework<br/>target echoed percent-encoded in an HTML body; no credential requested"]
    Route -->|"yes - GET or HEAD on / or /good-evening"| Creds{"Does the request carry<br/>a credential, token or cookie?"}
    Creds -->|"yes - Authorization, X-Api-Key, Cookie, user:pass@ target"| Ignored["Credential is never read<br/>neither handler touches req"]
    Creds -->|"no"| Handler["PEP-4 handler replies 200, text/plain, a literal body<br/>no principal established, no session created, no token issued"]
    Ignored --> Handler
    Handler --> Outcome(["Exchange complete<br/>no identity, no session, no audit record"])
```

- `Gate` is the only node on the path that can refuse a caller, and it belongs to the host kernel rather than to project code (`server.js:3`); the refusal was observed as a failed TCP connect with no HTTP response.
- `Framing` and `Route` can both end the flow before any handler runs: the runtime answers `400` for a malformed request line and `431` for a header block beyond 16 KB, and the router answers `404` for any method or path outside the two defined routes. Neither reply asks who the caller is.
- `Creds` is a diagnostic question rather than a decision the code makes. A request carrying `Authorization: Bearer abc.def.ghi`, `X-Api-Key: secret123`, `Cookie: sid=abc` and `X-Forwarded-For: 10.0.0.1` took the `Ignored` branch and produced the identical header set and 14-byte body as a request carrying none of them, and an absolute-form target with embedded `user:pass@` credentials was served the same greeting.
- Both branches converge on `Handler`, which is the flow's whole security finding: no credential can change the outcome, because no credential is on any path the code reads (`server.js:8-18`).
- `Outcome` records the accountability gap: the exchange leaves no record other than the connection itself, which closes after the runtime's five-second idle budget.

#### 6.4.4.2 Authorization Flow Diagram

**Diagram 6.4.4-B — Authorization flow: reachability admits the caller, route matching selects the reply, and no decision about the caller is taken anywhere.**

```mermaid
flowchart TB
    Caller(["Any process on the host<br/>or in its network namespace"]) --> Connect["TCP connect to 127.0.0.1:3000"]
    Connect --> Zone{"PEP-1 host kernel<br/>is the destination loopback?"}
    Zone -->|"no"| Deny["Connection refused<br/>no 401 and no 403 exists in project code"]
    Zone -->|"yes"| Allowed["Reachable, therefore entitled to the route table<br/>the only admission rule in the system"]
    Allowed --> Match{"PEP-3 router<br/>do the method and path match a defined route?"}
    Match -->|"no"| Four04["404 from the default handler<br/>names the method and target that failed"]
    Match -->|"OPTIONS on a defined route"| Methods["200 with Allow: GET, HEAD<br/>route table disclosed to a reachable caller"]
    Match -->|"yes - GET or HEAD"| Serve["PEP-4 handler serves the route's literal<br/>200, text/plain, 14 or 13 bytes"]
    Match -.->|"no policy point exists here"| NoPolicy["No RBAC, no permission store,<br/>no resource owner, no audit trail"]
    Serve --> Outcome(["Caller receives a public literal<br/>entitlement cannot be distinguished"])
    Four04 --> Outcome
```

- `Zone` is PEP-1 and the first point that can say no (Table 6.4.2-D); it answers on the destination address alone and knows nothing about the caller.
- `Allowed` states the rule that replaces a policy engine: a caller that reaches the socket is admitted to the route table. It is admission, not authorization — the caller's identity, role and provenance play no part.
- `Match` is the only per-request decision inside the process. It compares method and path against the two routes declared at `server.js:8` and `server.js:14` and answers from that comparison: `200` for `GET` or `HEAD` on `/` or `/good-evening`, the `Allow` list for `OPTIONS`, and `404` for everything else. The rule constrains what is requested, never who is asking.
- The dashed edge to `NoPolicy` marks what a conventional authorization diagram would place between `Allowed` and `Serve` — a decision against a policy and a record of it — and records that neither exists (Sections 6.4.2.1 to 6.4.2.5).
- `Outcome` is the accountability gap in one node: every admitted caller receives a public literal, the `404` branch discloses only what failed, and nothing is logged, so the system cannot distinguish one caller from another even in retrospect.

#### 6.4.4.3 Security Zone Diagram

**Diagram 6.4.4-C — Security zones: the loopback interface as the single trust boundary, the process as the innermost zone, and the perimeters that do not exist.**

```mermaid
flowchart TB
    subgraph PublicZone["Public network - no path exists to the endpoint"]
        OffHost["Off-host client"]
        Peer["Peer on the same network"]
    end

    subgraph HostZone["Host operating system - the trust boundary"]
        Refusal["Kernel refusal<br/>non-loopback destination unreachable"]
        Install["Operator runs npm install<br/>68 packages resolved from the registry"]
        subgraph LoopZone["Loopback interface 127.0.0.1 - the only reachable zone"]
            Harness["Consuming harness on this host<br/>or in a shared network namespace"]
            OtherProc["Any other host-local process<br/>alike reach, no challenge, no record"]
            subgraph ProcZone["Node.js process - one listener, two routes, no stored data"]
                Boot["CMP-1 bind 127.0.0.1:3000"]
                Sock["Endpoint<br/>cleartext HTTP/1.1, no TLS"]
                Parser["PEP-2 llhttp framing<br/>400 or 431 on invalid framing"]
                Router["PEP-3 Express router<br/>method and path match"]
                Handler["PEP-4 handlers<br/>200 text/plain literals"]
                Warn["Default 404 handler<br/>HTML body, nosniff, CSP"]
                Line["stdout readiness line<br/>one per process lifetime"]
            end
        end
    end

    subgraph AbsentZone["Zones and controls that do not exist"]
        NoDmz["No DMZ, reverse proxy or WAF"]
        NoIdp["No identity provider or directory"]
        NoVault["No key store, secret store or CA"]
        NoLog["No access log or audit sink"]
    end

    OffHost -->|"connection attempt refused"| Refusal
    Peer -->|"connection attempt refused"| Refusal
    Harness -->|"cleartext request, no credential"| Sock
    OtherProc -->|"identical unauthenticated access"| Sock
    Install -->|"loads framework code into the process"| Router
    Boot --> Sock
    Boot -->|"listening event, once"| Line
    Sock --> Parser
    Parser -->|"request event"| Router
    Router -->|"matched route"| Handler
    Router -->|"no match"| Warn
    Refusal -.->|"the loopback bind replaces every perimeter control"| NoDmz
    Router -.->|"no identity is ever consulted"| NoIdp
    Sock -.->|"no key or certificate to load"| NoVault
    Handler -.->|"nothing is recorded per request"| NoLog
```

- The zone hierarchy is three deep and each level is a real boundary: `PublicZone` is separated by the kernel's address check, `LoopZone` is the only zone a caller can enter, and `ProcZone` holds no state that would warrant a further boundary inside the process.
- `PublicZone` has no inbound path: both nodes terminate at `Refusal`, which is where the off-host probe failed with a refused connection. No edge crosses from `PublicZone` to `LoopZone` in either direction.
- `Harness` and `OtherProc` are peers in the same zone by design: the consuming harness holds no privilege the operating system does not give it here, so a co-located harness has exactly the entitlement any other host-local process has (assumption `A-003`).
- `Install` is the one node in `HostZone` that reaches outside the host. It is the only off-host communication in the system's life, it precedes the process, and its result is unpinned: the manifest declares `express ^5.0.0` and the lockfile binds nothing, so the operator's installation decides which framework code the `Router`, `Handler` and `Warn` nodes execute.
- `Refusal` is the mechanism that makes `AbsentZone` tolerable: the four dashed edges record that no DMZ, identity zone, secret store or audit sink exists, and each is unnecessary only because nothing can enter `LoopZone` from outside the host.
- `Sock` carries the two facts that define the zone's posture — cleartext HTTP/1.1 and no TLS — and `Line` is the only channel leaving `ProcZone`, carrying one startup line per lifetime and nothing per request (`server.js:22-24`).

**Diagram validity.** All three sources use Mermaid.js syntax, close every `subgraph` with `end`, define entry nodes inside their own subgraphs, and use node identifiers distinct from every subgraph name. Each rendered to SVG with Mermaid CLI 12.2.0 without warnings or syntax-error markers.



### 6.4.5 References

**Repository files cited as evidence.**

- `server.js` — the entire runtime surface of the system and the basis for every claim in this section. `require('express')` at line 1 is the only import, establishing that `crypto`, `tls`, `https`, `net` and `fs` are absent and that the framework is the only third-party code loaded. `hostname = '127.0.0.1'` at line 3 and `port = 3000` at line 4 are the compile-time coordinates that carry the system's only network control, and `app.listen(port, hostname)` at line 20 binds them. The two route definitions at lines 8-12 (`/`) and 14-18 (`/good-evening`) each read no property of `req` and write only `statusCode`, `Content-Type: text/plain` and a literal body of 14 and 13 bytes. `server.once('listening', ...)` with its single `console.log` at lines 22-24 is the only record the process produces. No credential, session, token, role, policy, key, cipher, security header, middleware or audit record appears anywhere in the file.
- `package.json` — package identity `hello_world` `1.0.0` and description (lines 2-4), `main` naming an absent `index.js` (line 5), the `test` script that echoes and exits 1 by design (line 7, constraint `C-004`), `"author": "hxu"` (line 9 — the sole match for the `auth` stem in the repository-wide sweep and the only identity metadata present), the MIT license declaration (line 10), and the dependency declaration `"express": "^5.0.0"` (lines 11-13) that ends the empty dependency graph recorded in decision `AD-6` and constraint `C-002`. The absence of an `engines` field leaves the runtime unpinned (`C-007`).
- `package-lock.json` — `lockfileVersion` 3 with `requires: true` (lines 3-4) and a `packages` map containing only the root package record (lines 5-12). Establishes that no dependency is locked, no `integrity` hash exists for any package, and `npm ci` cannot run against the manifest as declared.
- `README.md` — title `hao-backprop-test` (line 1) and the instruction "test project for backprop integration. Do not touch!" (line 2), the only change-control statement in the repository and the reason this section documents as-built posture (assumption `A-005`).
- Repository root (`""`) — confirmed to hold exactly four tracked source files (`README.md`, `package.json`, `package-lock.json`, `server.js`) plus the `blitzy/documentation/` folder, with no `node_modules`, no `.npmrc`, no `LICENSE` file, no CI configuration, no container or orchestrator manifest, no proxy configuration and no `.blitzyignore`. Establishes the absence of every perimeter control named in Diagram 6.4.4-C and the absence of any committed configuration or secret.

**Framework source inspected.** Express was installed outside the checkout from the declared range and read at the version the range resolved to, without modifying the repository.

- `express` 5.3.0 (`node_modules/express`) — the resolved version of `^5.0.0`. `lib/application.js:94-95` enables `x-powered-by` and sets `etag` to `weak` by default; `lib/application.js:160-161` emits `X-Powered-By: Express` while that setting is enabled, which the repository never disables; `lib/application.js:91-96` derives `env` from `process.env.NODE_ENV`, the only environment read in the process, and `lib/application.js:617` writes framework errors to stderr when `env` is not `test`. Together these establish the fingerprinting header, the default settings recorded in Table 6.4.1-B, and the fact that neither routes nor middleware can be made to parse a body without a change to `server.js`.
- `finalhandler` 2.1.1 — constructs the unmatched-target message as `Cannot <METHOD> <target>` (`index.js:107`, target percent-encoded through `encodeurl`, message HTML-escaped through `escape-html` at `index.js:36`), sets `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` (`index.js:267-268`), and selects `err.stack` as the response message when `env` is not `production` (`index.js:160-162`). Establishes the `404` header set, the single reflection path recorded in Section 6.4.3.3, and the error-detail behaviour that no route can trigger today.
- `router` 2.3.0 — matches method and path against declared routes and answers `OPTIONS` with `Allow` (`index.js:734-761`). Establishes the `Allow: GET, HEAD` reply recorded as a disclosure in Table 6.4.2-E and the PEP-3 rule in Table 6.4.2-D.

**Version-control evidence.**

- Git history across all refs — the branch `abk-8313-qa` at `efe3107` (a merge of the documentation pull request) contains seven tracked files. The development sequence visible in history is `9a12e26` ("Add files via upload") with the original `http`-module script, then `296f9d0` ("Declare express dependency in package.json"), `59dcfa5` ("Serve /good-evening from Express alongside the existing / route") and `a36702e` ("Gate the startup readiness log on a successful bind"). The remote is `https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git`. This establishes that no credential, key, certificate, secret, policy file or security configuration has ever been committed, and that the divergence recorded in Section 6.4.1.1 comes from the framework migration in those commits.
- Commit `edfc6e8` ("Create userService.js") exists on a side branch that is not an ancestor of the checkout. Its file `userService.js` returns a constant object from `getUser` and holds no credential, hash or store; it is not present in the working tree and therefore contributes nothing to the running system's security posture.

**Published sections cross-referenced by this section.**

- Section 2.4 (Implementation Considerations) — assumptions `A-001` to `A-006` (notably `A-003`, the co-located consumer that makes the loopback bind meaningful, and `A-005`, the unmodified repository), constraints `C-001` to `C-007` (notably `C-002`, `C-004` and `C-007`), and `F-002-RQ-001` on the loopback bind.
- Section 3.4 (Third-Party Services) — the absence of any identity provider, monitoring agent or cloud platform, and therefore of any key or credential management path.
- Section 5.2 (Component Details) — component identifiers `CMP-1` to `CMP-6` used in Diagram 6.4.4-C.
- Section 5.3 (Technical Decisions) — `AD-2` (inbound-only communication), `AD-3` (no persistence), `AD-4` (no caching layer), `AD-5` (the loopback bind as the sole network control, Section 5.3.5) and `AD-6` (standard-library `http` only, Section 5.3.6), whose dependency relation makes `AD-5` the load-bearing decision.
- Section 5.4 (Cross-Cutting Concerns) — Section 5.4.1 and Section 5.4.2 (no metrics, no request log, no correlation identifier), Section 5.4.3 (error ownership delegated to kernel and runtime) and Section 5.4.4 (authentication and authorization framework absent).
- Section 6.3 (Integration Architecture) — Section 6.3.1.3 and Section 6.3.1.4 (authentication methods and authorization framework absent, with the loopback bind substituting for both), Section 6.3.1.5 (no rate limiting, no `429` path), Section 6.3.2.5 (runtime rejections) and Section 6.3.3.1 (no third-party integration).
- Section 10.2 (Glossary) — the `PEP-1` to `PEP-3` mapping, extended in Section 6.4.2.4 by the router as a fourth enforcement point.
- Section 6.4.1 of this section's earlier baseline — the pre-Express applicability determination, superseded by the divergence table in Section 6.4.1.1 where the checkout's manifest and framework contradict it.

**Runtime verification supporting statements in this section.** Taken on the unmodified checkout with Node.js `v22.23.5` and npm `11.21.3`, with `express@^5.0.0` installed outside the repository and resolved through `NODE_PATH` so that no file in the checkout changed.

- Clean checkout start: `node server.js` fails with `Error: Cannot find module 'express'` and exit status 1; `ls` shows no `node_modules`. `npm ci --dry-run` in a copy of the manifest and lockfile fails with `EUSAGE` and `Missing: express@5.3.0 from lock file`.
- Installed tree: 68 packages resolved from the declared range; `npm audit` reported 0 informational, low, moderate, high or critical vulnerabilities on 2026-12-29; `require('express')` loads 130 modules, including `body-parser`, `qs`, `cookie` and `cookie-signature`, none of which any route reaches.
- Framework defaults read at runtime: `x-powered-by` enabled, `etag` `weak`, `trust proxy` false, `env` `development` with `NODE_ENV` unset.
- Listen socket: `LISTEN 127.0.0.1:3000`, backlog 511, owned by a single `node` process; readiness line `Server running at http://127.0.0.1:3000/` on stdout with stderr empty.
- Route responses: `GET /` — `200`, `X-Powered-By: Express`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n`; `GET /good-evening` — `200`, same header set, `Content-Length: 13`, body `Good evening\n`; `HEAD /` — `200` with no body and no `Content-Length`.
- Method and path sweep: `OPTIONS /` — `200`, `Allow: GET, HEAD`, `Content-Type: text/plain`, `X-Content-Type-Options: nosniff`, body `GET, HEAD` (9 bytes); `OPTIONS /nope`, `POST /`, `DELETE /good-evening`, `TRACE /` and `GET /admin/users/42` — each `404` with `X-Powered-By: Express`, `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff`, `Content-Type: text/html; charset=utf-8` and a body of the form `<pre>Cannot GET /nope</pre>`.
- Credential-bearing request: `GET /?token=xyz` carrying `Authorization: Bearer abc.def.ghi`, `X-Api-Key: secret123`, `Cookie: sid=abc`, `Origin: http://evil.example`, `X-Forwarded-For: 10.0.0.1` and `X-Forwarded-Proto: https` returned the identical header set and 14-byte body of the unauthenticated request, with no challenge, no cookie set and no echo of any value.
- Reflection and traversal probes: `GET <script>alert(1)</script>` and `GET /%3Cscript%3Ealert(1)%3C/script%3E` both returned `404` with the target echoed as `%3Cscript%3Ealert(1)%3C/script%3E`; `GET /../../../../etc/passwd?x=%00%27` (sent with `--path-as-is`) returned `404`. A `POST` carrying `{"user":"admin","role":"superuser"}` returned `404` without the body being read.
- CORS preflight probe: `OPTIONS /` with `Origin: http://evil.example`, `Access-Control-Request-Method: DELETE` and `Access-Control-Request-Headers: authorization` returned `200` with `Allow: GET, HEAD` and no `Access-Control-*` response header.
- Framing probes over a raw socket: `BADREQUESTLINE` returned `400 Bad Request` with `Connection: close` and no `X-Powered-By`; a 20 KB header block returned `431 Request Header Fields Too Large` with `Connection: close`; `Expect: 100-continue` was answered `100 Continue` followed by `404` for the `POST`; an absolute-form target carrying `user:pass@127.0.0.1:3000` was answered `200`.
- Transport and reachability probes: `curl -k https://127.0.0.1:3000/` exited 35 and `openssl s_client -connect 127.0.0.1:3000` reported `ssl3_get_record:wrong version number` with `no peer certificate available`; `curl http://100.64.48.16:3000/` — the host's own non-loopback address — exited 7 with the connection refused.
- Audit-trail probe: stdout held exactly one line and stderr zero bytes after the full probe set above; `/proc/<pid>/fd` listed only pipes, the listening and connected sockets, eventfds and an `io_uring` descriptor, with no file open; no file was created in the working directory. A second instance started on the same port exited 1 on an unhandled `EADDRINUSE` error.
- Repository-wide text sweep of the four tracked files: the identity, session, token, credential, password, authorization, audit, cryptographic, key, masking, web-hardening, compliance and configuration term groups listed in Table 6.4.1-C returned no match other than `"author"` at `package.json:9` and the `license` field at `package.json:10` and `package-lock.json:10`.
- Module-load observation: `process.moduleLoadList` shows `NativeModule crypto` loaded for a bare `node -e` as well as with the framework required, confirming that the runtime's `crypto` module is Node.js bootstrap code rather than something the framework adds.
- Diagram validation: each Mermaid source in Section 6.4.4 rendered to SVG with Mermaid CLI 12.2.0 with no warnings and no syntax-error markers.

**External sources.** The npm registry was consulted for the current version of the declared range (`npm view express version` returned `5.3.0` on 2026-12-29) and `npm audit` was run once against the resolved tree (§ above). No other external source was consulted; every other statement in this section derives from the tracked files, the framework source at the resolved version, Git metadata, or a command run on the host.



## 6.5 Monitoring and Observability

### 6.5.1 Applicability Determination

**Detailed Monitoring Architecture is not applicable for this system.**

The system is one Node.js process executing one 24-line module that answers two paths with constant replies (`server.js:1-24`). Nothing inside it is instrumented: the module creates no counter, opens no outbound connection (`server.js:1` is its only import), and declares no telemetry, logging, metrics or tracing dependency (`package.json:11-13`). Every observable signal the system produces is a by-product of the process boundary — the `Date` header the Node.js runtime writes into each response, one readiness line on stdout, and the exit status when a start fails.

A text sweep of every file that carries code or configuration returned no observability construct of any kind, so the statement above is a property of the code rather than an assessment of unfinished work.

**Table 6.5.1-A — Observability vocabulary searched across `server.js`, `package.json`, `package-lock.json` and `README.md`, with results.**

| Construct group | Terms searched | Result |
|---|---|---|
| Metrics and export | `prometheus`, `opentelemetry`, `otel`, `statsd`, `datadog`, `newrelic`, `cloudwatch`, `collector`, `exporter`, `histogram`, `counter`, `gauge`, `/metrics`, `telemetry`, `instrument`, `apm` | No match |
| Dashboards and alerting | `grafana`, `kibana`, `dashboard`, `alert`, `alarm`, `pager`, `pagerduty`, `oncall`, `webhook`, `slack`, `opsgenie` | No match |
| Tracing | `jaeger`, `zipkin`, `trace`, `span`, `correlation`, `request-id`, `x-request` | No match |
| Logging | `winston`, `pino`, `bunyan`, `morgan`, `logger`, `log level`, `console`, `stdout`, `stderr` | One match — `console.log` at `server.js:23` |
| Health and probes | `health`, `readiness`, `liveness`, `probe`, `/status`, `/ready`, `/live` | No match |
| SLA and performance targets | `sla`, `slo`, `sli`, `uptime`, `availability`, `latency`, `throughput`, `p95`, `p99`, `rps`, `error rate` | No match |
| Runtime and lifecycle hooks | `process.env`, `NODE_ENV`, `DEBUG`, `signal`, `SIGTERM`, `SIGINT`, `uncaught`, `unhandled` | One match — `package.json:7`, the placeholder test script's `exit 1` |

**Table 6.5.1-B — Why a monitoring architecture cannot exist here, by cause.**

| Cause | How it rules monitoring out | Evidence |
|---|---|---|
| One module, one process, no internal boundary | `CMP-1` to `CMP-5` all live inside one 24-line module that exports nothing, so there is no component boundary to instrument and nowhere to host an agent | `server.js:1-24` |
| No telemetry dependency | The only declared dependency is `express ^5.0.0`; no client library for a metrics registry, log shipper, trace exporter or alert channel can be resolved, and adding one would be a baseline change | `package.json:11-13`, `C-001` |
| No configuration surface | Host and port are `const` literals and project code reads no environment variable, so no endpoint, service name, sample rate or environment tag could be injected (`PORT` and `HOST` had no effect in verification) | `server.js:3-4`, `C-002` |
| Stateless constant replies | Neither handler reads the request, holds state or performs I/O, so there is no internal behaviour a metric or span could describe beyond a literal `200` | `server.js:8-18`, §5.4.2 |

**Table 6.5.1-C — The signals the system actually produces, and who produces them.**

| Signal | Producer | What it establishes | Evidence |
|---|---|---|---|
| Readiness line, 41 bytes on stdout | `CMP-5` readiness notifier | The kernel granted the port and the listener is accepting connections; because it hangs off `server.once('listening')`, its absence is a reliable negative | `server.js:22-24`, `AD-7`, verified |
| Exit status `1` with a stderr stack | Node.js on an unhandled `error` event | Which fatal startup class occurred: `E-1` port held, or `E-2` dependency unresolvable | verified, 626-byte stderr report |
| Exit status `143` or `130`, no output | Kernel signal delivery | The process was stopped by an operator; no drain and no shutdown record exists | verified, `E-11` |
| Response `Date` header, one per reply | Node.js HTTP runtime | The only timestamp anywhere at the HTTP boundary, at one-second resolution | verified on `200` and `404` |
| The HTTP replies themselves | `CMP-3` handlers, `CMP-4` `finalhandler` | Whether the published contract holds; the only per-request evidence obtainable | verified |
| `ECONNREFUSED` at the caller | Kernel, outside the process | The service is not listening | verified, `E-12` |
| Framework debug lines on stderr | Express 5.3.0, `router` and `finalhandler`, only when `DEBUG` names a namespace | Opt-in boot settings and dispatch trail with ISO-8601 timestamps | verified, see §6.5.2.2 |

**Basic monitoring practices followed instead.** Because nothing inside the four tracked files collects, stores or publishes anything, every practice below is carried out from outside the repository — by whichever supervisor, operator or integration harness launches the process. These five are the complete set the system supports.

**Table 6.5.1-D — The basic monitoring practices that stand in place of a monitoring architecture.**

| Practice | Mechanism | Signal it yields | Evidence |
|---|---|---|---|
| Loopback socket probe with contract assertion | HTTP `GET` to `http://127.0.0.1:3000/` and `/good-evening`, client timeout applied, reply asserted | Reachability, event-loop responsiveness and reply correctness; a bare `200` check proves only that something answered | `server.js:8-18`, verified |
| Readiness-line capture | Read the launched process's stdout for `Server running at http://127.0.0.1:3000/` | That the bind succeeded; absence is the failure marker | `server.js:22-24`, verified |
| Exit-status and stderr capture | Supervise the process and retain its exit code and stderr | Fault class on a failed start; `E-1` produces exit `1` with an `EADDRINUSE` stack | verified |
| Framework diagnostic opt-in | Launch with `DEBUG=express:application` or `DEBUG=router,finalhandler`, capture stderr | Boot settings and one line per dispatch and per `404`; the nearest thing to a request log, and available only if the variable is set at launch | verified |
| Host placement and capacity accounting | Track one instance per host, port `3000` occupancy, and the process's RSS, thread and descriptor counts from the operating system | Capacity headroom; no in-process figure substitutes for it | verified `EADDRINUSE`, `/proc/<pid>` |

Two readings of those practices govern the rest of this section. First, a probe that receives `200` cannot distinguish a healthy instance from one serving the wrong body, so any check must assert status, media type and body length rather than the status alone (§5.4.1). Second, nothing in the process records that a request arrived, was rejected or was malformed: the only record of a request is the one the caller holds, because `finalhandler`'s `404` and the runtime's `400`, `431` and `408` are written without project code running (§5.4.3.1).

**Table 6.5.1-E — What each requested area of this section resolves to for this system.**

| Requested area | As-built position | Covered in |
|---|---|---|
| Metrics collection, log aggregation, distributed tracing, alert management, dashboard design | None exists; an external observer's probes and captured output are the whole of it | §6.5.2 |
| Health checks, performance metrics, business metrics, SLA monitoring, capacity tracking | No health path, no metric and no declared target; probe-derived and host-level observation only | §6.5.3 |
| Alert routing, escalation, runbooks, post-mortem, improvement tracking | No repository artefact; the minimum procedures the produced signals support are recorded | §6.5.4 |
| Monitoring architecture, alert flow and dashboard layout diagrams | Delivered as absence-aware diagrams over the real topology, marking each element the system does not have | §6.5.5 |

Where a sub-section below needs a number the repository does not supply — a probe interval, an alert threshold, an availability target — the figure is labelled **recommended** and reads as an observer-side setting with no counterpart in the code. Nothing in Section 6.5 is a value the system enforces.


### 6.5.2 Monitoring Infrastructure

No monitoring infrastructure exists in this system: no agent, exporter, collector, shipper, telemetry backend, dashboard definition, alert rule or notification channel. Each element below is absent for the same three reasons — the module instruments nothing (`server.js:1-24`), the dependency graph contains only `express` and its framework tree (`package.json:11-13`), and there is no configuration surface through which an endpoint, service identity or sample rate could be supplied (`C-002`). The sub-sections record the as-built position for each element together with the mechanism that occupies its place.

#### 6.5.2.1 Metrics Collection

No metric is collected, stored or exposed. Each handler performs three synchronous writes with no instrumentation before or after them (`server.js:8-18`); no counter, gauge, histogram or timer is created; no registry object exists; and the pull route is closed because no route exists at all — a request to `/metrics` returned `404`, `text/html; charset=utf-8`, 146 bytes of `finalhandler` HTML (verified), as did every other candidate path in §6.5.3.1. The push route is closed as well: `server.js:1` requires `express` and nothing else, so the process opens no outbound connection and makes no export call.

**Table 6.5.2-A — Metric source, presence, and the as-built stand-in.**

| Metric source | Present | Stand-in or bound |
|---|---|---|
| In-process instrumentation | No — no counter, gauge, histogram or timer appears anywhere in the module | Client-side timing and assertion of each reply, taken by the caller |
| Pull endpoint | No — `/metrics` answers `404` HTML, as does every unpublished path | An HTTP probe of the two published paths, which yields a reply and no data |
| Push exporter | No — no outbound connection is opened and no destination is named anywhere in the repository | None |
| Runtime diagnostics | Not read — the runtime holds CPU, memory and handle figures internally, but no code reads or publishes them | Host-level observation of the OS process (`/proc/<pid>`) |

Because the process publishes nothing, every figure available for this system is derived at the moment of observation and survives only if the observer stores it. Table 6.5.2-B defines the derivable signals; none of them exists as a stored time series, and the measured values are point-in-time results of this verification, not a running history.

**Table 6.5.2-B — Metric definitions for the signals an external observer can derive.**

| Signal | How an external observer derives it | Basis | Value measured |
|---|---|---|---|
| Liveness | HTTP `GET` on `/` with a client timeout; `200` within the timeout is the only positive proof obtainable | Probe | `200` on every probe; no other path answers `200` |
| Start success | Presence of the 41-byte readiness line on the launched process's stdout | stdout capture | One line per successful start; none on a failed bind |
| Start latency | Interval from process spawn to the readiness line | stdout capture with timestamps | 76 ms, 81 ms, 90 ms over three runs |
| Request service time | Client timing of each reply on a reused connection | Probe timing | min 0.11 ms, median 0.15 ms, p95 0.60 ms, max 8.96 ms over 300 requests on `/` |
| Connect-plus-reply time | Client timing with a fresh connection per request | Probe timing | min 0.14 ms, median 0.21 ms, max 1.17 ms over 20 requests |
| Contract conformance | Status, media type and body length asserted per reply | Probe assertion | `200`, `text/plain`, 14 bytes on `/`; 13 bytes on `/good-evening` |
| Rejection behaviour | Status, media type and body length on an unpublished path | Probe | `404`, `text/html; charset=utf-8`, 143 bytes for `/nope`; 145 to 154 bytes across the 15 candidate paths probed |
| Fault class | Exit status and stderr text of the launched process | Supervisor capture | Exit `1` with a 626-byte stderr report on `E-1`; exit `143` on `SIGTERM`, `130` on `SIGINT` |
| Concurrency absorbed | Parallel client burst with every reply checked | Probe burst | 100 of 100 requests returned `200` in 15 ms wall time |
| Output volume | Bytes written to stdout and stderr across a request burst | Supervisor capture | 41 bytes stdout, 0 bytes stderr after more than 520 requests |
| Resident footprint | `/proc/<pid>` `VmRSS`, `Threads` and open descriptor count | Host observation | 64,828 kB RSS, 7 threads, 22 descriptors at idle after one request |

The last three rows matter more than their size suggests: output volume is constant because no request produces a record, and the footprint is constant because no request allocates beyond the literal. Neither can therefore be used as a load proxy, which leaves client-side timing as the only quantitative view of this service.

#### 6.5.2.2 Log Aggregation

The system has exactly one log statement: `console.log` inside the one-shot `listening` listener (`server.js:23`). It is a free-form template literal carrying the two bind constants, with no level, timestamp, service name, request identifier or structured field, and it is the only record the process ever produces. No access log exists, no error log exists other than an unhandled runtime abort reaching stderr, and nothing ships, rotates or retains a line.

**Table 6.5.2-C — Logging dimension, as implemented, and the aggregation consequence.**

| Logging dimension | As implemented | Aggregation consequence |
|---|---|---|
| Statements in the codebase | One, at `server.js:23` | No request-handling event is ever emitted, so there is nothing to aggregate per request |
| Format | Free-form plain text with no level, timestamp or identifier | Lines from successive starts cannot be ordered or attributed except by arrival order at the collector |
| Destination | The process's stdout stream; no file, rotation or retention | The sink is a property of how the process was launched, not of the code |
| Volume | 41 bytes per process lifetime; unchanged after 300 sequential, 100 sequential and 100 concurrent requests (verified) | Log volume cannot serve as a traffic or error proxy |
| Failure output | An unhandled `error` event writes a runtime-formatted stack trace to stderr with no level prefix | A failed start appears only on stderr, and only to whoever captured it |
| Request records | None — `req` is never read at `server.js:8` or `server.js:14` | No path, method, status, duration or peer address is ever recorded |

**The framework diagnostic channel.** The only per-request records available anywhere in the running system come from the `debug` package inside the Express tree (`debug 4.4.3`, a direct dependency of `express ^5.3.0`) and appear only when the launching process sets `DEBUG` to a namespace. This is a framework affordance, not project code: nothing in `server.js` reads an environment variable, so the behaviour is present whenever the process runs and the project neither documents nor controls it.

**Table 6.5.2-D — Framework diagnostic namespaces reachable in this system, with what each emits.**

| Namespace | Enabling and content | Limit |
|---|---|---|
| `express:application` | `DEBUG=express:application`; one ISO-8601-stamped line per default setting plus `booting in development mode` — 13 lines, 1,013 bytes (verified) | Startup only; nothing after the boot sequence |
| `router` | `DEBUG=router`; one line per dispatch, `router dispatching GET /nope` | Path and method only — no status, duration, byte count or peer address |
| `finalhandler` | `DEBUG=finalhandler`; `finalhandler default 404` for each unmatched request | Unmatched paths only; `200` replies produce no line |
| `express:view`, `router:layer`, `router:route` | `DEBUG=express:*`; view lookup and render lines | No line was emitted for either registered route: no view engine is configured and the probe produced only the dispatch line |

Two properties limit this channel as an aggregation source. The lines go to `process.stderr` (`node_modules/debug/src/node.js:194`), so they share the stream with fatal stack traces, and their shape depends on the sink: ISO-8601 UTC timestamps when stderr is not a TTY (`:186`), humanised relative offsets with colour codes when it is (`:176`). And they exist only if the variable is set on the launching process — a supervisor that does not set it collects the 41-byte readiness line and nothing else. `NODE_ENV` is the one other environment value Express reads (`node_modules/express/lib/application.js:91`); setting it to `production` changed the `env` setting and `view cache` in the boot lines and left the `404` reply byte-identical (143 bytes for `/nope`, verified).

#### 6.5.2.3 Distributed Tracing

No tracing exists, and the system's shape makes it inapplicable rather than merely unimplemented: one process, no outbound call, no span, and nothing to propagate context to. The response header set was verified as `X-Powered-By`, `Content-Type`, `Content-Length`, `Date`, `Connection` and `Keep-Alive`, with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` added on `404`. No request or trace identifier is returned, and none would be accepted: `req` is never read, so an inbound trace context header is ignored. The `Date` header is the only timestamp the system exposes at the HTTP boundary, and it is generated per response by the runtime at one-second resolution.

**Table 6.5.2-E — Latent interval, where it occurs, and its as-built tracing status.**

| Interval | Where it occurs | As-built status |
|---|---|---|
| Process launch to readiness | Startup, before the one-shot `listening` listener fires | Real and measurable at 76 to 90 ms; recorded as one untimed line |
| Request service time | Dispatch and the handler's three literal writes | Real at a 0.15 ms median; no span and no per-request record |
| Idle connection expiry | Runtime keep-alive timer, advertised as `Keep-Alive: timeout=5` | Real, teardown at about 6.0 s; never recorded |
| Header and whole-request budgets | Runtime timers, `408` at about 88.6 s on stalled headers | Real; never recorded (`E-5`) |

Tracing a request therefore means instrumenting the caller. Since a reply is produced in one tick with no downstream dependency, there is no second participant, no fan-out and no causal chain that spans could reconstruct.

#### 6.5.2.4 Alert Management

No alert management function exists: no rule, threshold, severity, notification target, credential, deduplication key, silence window or acknowledgement record appears anywhere in the repository, and the dependency set rules out a notification integration without a baseline change.

**Table 6.5.2-F — Alert-management function, presence, and substitute.**

| Alert-management function | Present | Substitute |
|---|---|---|
| Condition evaluation | No rule of any kind | Judgement of the process supervisor or the operator, or the caller's own assertion |
| Notification delivery | No channel, target or credential | The stderr stack trace on the console of whoever launched the process |
| Deduplication and silencing | Absent | Not applicable: there is no alert stream to suppress |
| Routing and history | Absent | Nothing is retained; the process writes no file and holds no state |

The consequence is that an alert here can only be an observation made by whatever launched the process — a supervisor watching exit status and stdout, or a caller receiving a refused connection. The service cannot alert on its own degradation, because no degraded state exists to detect: each handler has one unconditional path, no `5xx` is producible (`E-14`), and there is no cache, dependency or quota to exhaust (§6.1.4.5). The matrix below is therefore an external-observer configuration, and its thresholds are **recommended**, chosen above the measured baselines of Table 6.5.2-B so that a healthy instance cannot trip them.

**Table 6.5.2-G — Alert threshold matrix (recommended; no rule of this kind exists in the repository).**

| Alert condition | Detection | Threshold (recommended) | Severity |
|---|---|---|---|
| Service not listening | TCP connect to `127.0.0.1:3000` refused (`curl` exit `7`) | Two consecutive probe failures, 5 s apart | Critical |
| Start did not complete | No readiness line within the launch window | 5 s after spawn — 55× the 90 ms measured worst case | Critical |
| Reply contract broken | Probe asserts status, media type and body length | Any mismatch: not `200`, not `text/plain`, not 14 bytes on `/`, not 13 on `/good-evening` | Critical |
| Restart churn | Readiness-line count per hour on the captured stdout | More than one readiness line in 15 minutes | Warning |
| Latency degradation | Probe timing on `/` on a reused connection | p95 above 50 ms sustained for one minute — 83× the 0.60 ms measured p95 | Warning |
| Unexpected rejection | `404` observed for `/` or `/good-evening` | Any occurrence | Critical |
| Server error rate | Not applicable | No `5xx` can be produced; `E-14` is unreachable in three literal writes | Not applicable |

Two entries in that matrix carry the design information. The absent `5xx` row is not an oversight: no code path in `server.js:8-18` can raise an error, so an error-rate alert would sit permanently at zero and would measure nothing. And the restart-churn row is the only detector of a supervisor loop, because a process that is repeatedly relaunched into a held port prints no readiness line and exits `1` each time — visible only as the exit-status and stderr record of the supervisor.

#### 6.5.2.5 Dashboard Design

No dashboard exists, and none could be bound to data from this repository: nothing publishes metrics (§6.5.2.1), the log stream is one line per process lifetime (§6.5.2.2), and no backend, agent or dashboard definition file is tracked.

A dashboard for this system is therefore an external artefact whose only legitimate panels are probe-derived or derived from captured stdout and exit codes. A panel with no such source must read as unavailable, never as a zero: the process does not report a figure that a chart could plot, and rendering "0 errors per second" from an absent source would assert a measurement nobody took. Diagram 6.5.5-C lays out those panels and names the source of each.

**Table 6.5.2-H — Panel group, available data source, and presence in the repository.**

| Panel group | Data source available | In repository |
|---|---|---|
| Liveness and availability | External probe results against `127.0.0.1:3000` | No |
| Start and restart events | Captured readiness lines plus the exit status of each launch | No |
| Latency | Probe client timing per request | No |
| Rejection rate | Probe-observed `404` replies only; the runtime's `400`, `431` and `408` are answered without project code and never recorded | No |
| Resource usage | Host-level RSS, thread and descriptor counts; no in-process figure exists | No |
| History and trend | Whatever retention the external observer keeps; the process keeps none | No |


### 6.5.3 Observability Patterns

No observability pattern is implemented in the repository. Each of the five requested patterns is recorded below with its as-built position and with the externally supplied substitute; where a substitute involves a probe interval, threshold or target, it is labelled **recommended** and does not exist in the code.

#### 6.5.3.1 Health Checks

The system has no health, readiness, liveness, status or version endpoint. Fifteen candidate paths were probed on a running instance and each returned Express's default `404` with `text/html; charset=utf-8` and the framework's `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` headers. `HEAD` and `OPTIONS` on those paths answer `404` as well: only the two `app.get` registrations exist (`server.js:8`, `server.js:14`), so every other path and method is unmatched.

**Table 6.5.3-A — Candidate health and metrics paths probed, and what each returned.**

| Path probed | Status | Body bytes (`GET`) | Usable as a probe target |
|---|---|---|---|
| `/health`, `/healthz`, `/status`, `/ready`, `/live`, `/readiness`, `/liveness`, `/readyz`, `/livez` | `404` | 143 to 148 | No — framework `404` page |
| `/metrics`, `/version`, `/debug`, `/-/health`, `/-/ready`, `/actuator/health` | `404` | 144 to 154 | No — framework `404` page |
| `/` | `200` | 14 | Yes, with the body asserted |
| `/good-evening` | `200` | 13 | Yes, with the body asserted |

**What a health check can and cannot establish.** The only reachable positive signal is a `200` from one of the two published paths, and because each handler returns its literal for anything that reaches it, a bare status check cannot distinguish a healthy instance from one that is alive but answering wrongly — nor from one saturated behind the kernel accept queue. A usable check therefore asserts all three of status, media type and body length. Two further distinctions follow from the code:

- **Readiness is the readiness line, not a path.** `CMP-5` prints the 41-byte line from `server.once('listening')`, which fires only after the kernel grants the bind (`server.js:22-24`, `AD-7`). A launch that finds port `3000` held prints nothing and exits `1` with an `EADDRINUSE` stack (verified), so "no line" is a dependable negative and "line present" a dependable positive.
- **Liveness is the probe, not a path.** The process publishes no heartbeat, so liveness is inferred from whether the loopback socket answers within the client's timeout.

**Table 6.5.3-B — Check definitions an external observer can run (intervals and timeouts recommended, not implemented).**

| Check | Target | Pass criterion | Interval and timeout |
|---|---|---|---|
| Readiness at start | Captured stdout of the launch | The 41-byte line `Server running at http://127.0.0.1:3000/` appears | Within 5 s of spawn; measured worst case 90 ms |
| Liveness | `GET http://127.0.0.1:3000/` | `200`, `Content-Type: text/plain`, 14-byte body | Every 30 s; 2 s timeout |
| Second-path correctness | `GET http://127.0.0.1:3000/good-evening` | `200`, `Content-Type: text/plain`, 13-byte body | Every 30 s; 2 s timeout |
| Single-instance ownership | A second launch attempt | Exits `1` with `EADDRINUSE` and no readiness line — the port is held by the intended process | At deploy time only |
| Absence detection | `GET` with no listener | Connection refused (`curl` exit `7`) is the failure signal, since the service emits nothing when down | Same 30 s cadence |

#### 6.5.3.2 Performance Metrics

No performance metric is produced, published or targeted (`C-010`, §5.4.5). The figures below were measured against a running instance during this verification: they describe the system as built, at a point in time, and no series exists behind them.

**Table 6.5.3-C — Performance measurements available to an external observer.**

| Measurement | Value | Method | Reading |
|---|---|---|---|
| `GET /` service time | min 0.11 ms, median 0.15 ms, p95 0.60 ms, max 8.96 ms | 300 sequential requests over one keep-alive connection | Handler work is three literal writes in one tick; the tail reflects cold-start effects, not queueing |
| `GET /good-evening` service time | min 0.10 ms, median 0.12 ms, max 1.94 ms | 100 sequential requests over one keep-alive connection | Indistinguishable from `/` |
| Connect-plus-reply time | min 0.14 ms, median 0.21 ms, max 1.17 ms | 20 requests, a fresh connection each | Connection setup dominates the reply |
| Concurrency absorbed | 100 of 100 requests `200` in 15 ms wall time | Parallel burst of 100 | One event loop serves all of them; no interleaving mid-reply |
| Launch-to-readiness | 76 ms, 81 ms, 90 ms | Three spawns, timed to the readiness line | Startup cost is framework load, not application work |
| Resident footprint | 64,828 kB RSS, 101,9324 kB virtual, 7 threads, 22 descriptors | `/proc/<pid>` at idle after one request | Constant per process; no per-request growth observed |
| Output per request | 0 bytes on stdout, 0 bytes on stderr | 520+ requests including a 100-request burst | No per-request cost is recorded anywhere |

The performance envelope is set by the single listener and its 511-entry accept queue, not by application work (§6.1.3.1). Since nothing is measured in-process, every figure in this table is a caller-side measurement, and a monitor that does not take it has no latency data at all.

#### 6.5.3.3 Business Metrics

The system has no business metric, and its business semantics are exhausted by two constants: `/` answers `Hello, World!\n` and `/good-evening` answers `Good evening\n` (`server.js:11`, `server.js:17`). There are no counters, no identifiers, no sessions and no persistence anywhere in the branch (§3.5), so no business fact exists inside the process to count. What an observer can construct is a request-shaped approximation, taken at the probe or the caller.

**Table 6.5.3-D — Business-meaningful metrics an observer can derive, and their limits.**

| Candidate metric | Derivable | Source | Limit |
|---|---|---|---|
| Replies served per path | Yes, by counting probe or caller observations | Observer's own request log | The process records nothing; the count is the observer's, not the service's |
| Share of requests rejected | Partly — only `404`s the observer itself sent | Probe observation | Runtime rejections (`400`, `431`, `408`) are answered without project code and are never visible to the service |
| Successful starts per period | Yes, by counting readiness lines | Captured stdout | Distinguishes a deployment from a restart loop; nothing else about the start is recorded |
| Availability minutes | Yes, from probe outcomes | Probe history | Bounded by manual restart, so it measures the operator's reaction time, not a service guarantee (§5.4.6) |
| Distinct published paths in service | Yes, by probing both paths | Probe | The route table is fixed at `server.js:8` and `server.js:14`; it cannot change at runtime |

One measurable property of the rejection path is worth recording because it is the only place caller input changes anything the system emits: the `GET` `404` body echoes the method and path inside `finalhandler`'s `<pre>` block, and its length was 138 bytes plus the path length across every candidate path probed — 143 bytes for a five-character path such as `/live`, 154 bytes for `/actuator/health`. Nothing about that reply is logged, so the echo exists only in the response the caller receives.

#### 6.5.3.4 SLA Monitoring

No service level agreement, objective, indicator, latency budget, throughput figure, availability target or error-rate target is recorded in the repository, and none is enforced in code (`C-010`, §5.4.5). An SLA is therefore an agreement between whoever operates the process and whoever consumes it; the table below records the position for each dimension and the closest measurable proxy.

**Table 6.5.3-E — SLA dimensions, the repository position, and the measurable proxy.**

| SLA dimension | Position in the repository | Measurable proxy | Measured baseline |
|---|---|---|---|
| Availability | No target; nothing restarts the process, so availability equals operator reaction time (`E-11`, §5.4.6) | Probe outcomes over time | Not measured as a percentage; a stopped process yields `ECONNREFUSED` |
| Latency | No target; handler cost is three literal writes | Probe timing per request | median 0.15 ms, p95 0.60 ms on `/` |
| Throughput | No target | Requests answered per interval before errors appear | 100 concurrent requests all `200` in 15 ms |
| Error rate | No target; deterministic by construction — a request either matches a path or is rejected, and no `5xx` exists | Share of probe replies that are not the expected literal | Not measured as a rate; the `5xx` class is unreachable (`E-14`) |
| Recovery time | No objective; recovery is manual (`R-1` to `R-3`) | Time from failure detection to a passing probe | Operator-dependent; launch itself takes 76 to 90 ms to readiness |
| Recovery point | Not applicable — nothing is persisted, so a restart loses only in-flight replies | — | `E-11`, §5.4.6 |

Two facts bound any SLA that might be written. First, no SLA can be monitored in-process: the system emits no success count and no error count, so every indicator has to be computed by the caller or the prober. Second, the only availability mechanism available today is a person relaunching the process, so an availability figure measures the response of the operator — an agreement with a consumer should be written against a supervision mechanism that does not yet exist in the repository (Project Guide §3, open decision on how the server is started, supervised and reached).

#### 6.5.3.5 Capacity Tracking

Capacity is not tracked anywhere, and the quantities that would be tracked are host-level rather than service-level. The inputs available are fixed by the two literals in `server.js:3-4`: one process per host, on one port, reachable only from the loopback interface.

**Table 6.5.3-F — Capacity inputs available for tracking, with their origin.**

| Capacity input | Value | Origin |
|---|---|---|
| Instances per host | 1 — a hard ceiling, not a target | Literal port `3000`; a second instance exits `1` (`E-1`) |
| Hosts able to reach the service | 1 — the loopback interface | Literal bind `127.0.0.1` |
| Accept queue | 511 pending connections | Node.js and OS default (§5.4.5) |
| Load carried without error | 100 concurrent requests, all `200`, 15 ms wall time | Verified burst |
| Process footprint | 64,828 kB RSS, 7 threads, 22 open descriptors | `/proc/<pid>` at idle |
| Growth with load | None observed: stdout held at 41 bytes and stderr at 0 bytes across 520+ requests | Verified burst |
| Startup cost per restart | 76 to 90 ms to the readiness line | Verified spawns |
| Install footprint | 68 packages under `node_modules/` | `express 5.3.0` resolution |

Tracking practice follows from the table: watch port `3000` occupancy for stray or duplicate instances, watch the process's RSS and descriptor count for drift, watch the readiness-line count for restart churn, and treat the connection timeouts as the concurrency budget — `Keep-Alive: timeout=5` advertised with teardown at about 6.0 s, and `408` at about 88.6 s on stalled headers. No in-process counter can substitute for any of these, because the process holds no counter.


### 6.5.4 Incident Response

The repository contains no incident-response artefact: no alert channel, no on-call or escalation record, no runbook, no incident register, no post-mortem template and no improvement tracker. What follows records, for each requested area, what the system's signals can actually support, and labels the minimum procedures as recommendations. The four recovery procedures `R-1` to `R-4` of §5.4.3.3 are the nearest thing to a runbook that already exists.

#### 6.5.4.1 Alert Routing

No routing exists: there is no destination, no channel, no credential, no severity mapping and no delivery mechanism anywhere in the repository, and no dependency that could carry a message. An alert in this system is an observation made by whatever launched the process.

**Table 6.5.4-A — Alert-routing element, presence, and substitute.**

| Routing element | Present | Substitute |
|---|---|---|
| Notification channel | No — no webhook, mail target, chat integration or agent | The console or log file of the launching process |
| Recipient and ownership record | No routing table; the only ownership record in the branch is `"author": "hxu"` | Repository owner, read from `package.json:9` |
| Severity classification | No | Operator judgement; the only distinction available is fatal start versus rejected request |
| Delivery confirmation or retry | No | None — a stderr line that nobody captured is gone |

**Table 6.5.4-B — Where each condition surfaces, and who can see it.**

| Condition | Surfaces as | Visible to |
|---|---|---|
| `E-1` port `3000` held | Exit `1`, 626-byte stderr report with the `EADDRINUSE` stack, stdout empty | Whoever captured the launch, and only then |
| `E-2` `express` unresolvable | Exit `1`, stderr `Cannot find module 'express'`, no readiness line | Whoever captured the launch |
| `E-11` termination or crash | Exit `143` on `SIGTERM`, `130` on `SIGINT`, no output; a crash writes a runtime stack to stderr | Supervisor or operator |
| `E-12` service down | Connection refused at the caller (`curl` exit `7`) | The caller or prober only |
| `E-3` to `E-8` rejected request | `400`, `431`, `408` or `404` returned to the caller | The caller only — the process records nothing |
| Contract drift | A `200` whose body is not the expected literal | The caller or prober only |

The asymmetry in that table is the routing fact that matters: a failed start is visible only on stderr, while a failed or rejected request is visible only to the caller. No single observer sees both unless the launching process captures streams and the same party also probes the socket.

#### 6.5.4.2 Escalation Procedures

No escalation procedure exists: no tiering, no acknowledgement target, no response-time commitment, no rotation and no contact list. The only change-control statement in the repository is `README.md:2` — "test project for backprop integration. Do not touch!" — which makes any code change an owner decision rather than an operator action (`C-001`), and the Project Guide records one related decision as still open: how the server is started, supervised and reached (Project Guide §3).

**Table 6.5.4-C — Escalation ladder an operator can adopt (recommended; no such record exists in the repository).**

| Condition | First action | Escalate when | To |
|---|---|---|---|
| Service not answering on loopback | Apply `R-3`: relaunch `node server.js`, await the readiness line, assert both replies | Relaunch fails, or the failure repeats within 15 minutes | The process supervisor's owner, then the repository owner |
| Start fails with `EADDRINUSE` | Apply `R-1`: identify and stop the process holding `127.0.0.1:3000`, relaunch | The holder cannot be identified on the host | Host owner with root access |
| Start fails with `Cannot find module 'express'` | Apply `R-2`: `CI=true npm install --no-package-lock` (never `npm ci`, `E-13`) | The registry is unreachable, so the install cannot complete | Repository owner, to decide on a vendored or pinned dependency |
| Reply contract broken | Confirm the tracked `server.js` at `HEAD` is what is running; restart from source | The committed file itself is wrong | Repository owner — a code change is a delivery, not an operation (`C-001`) |
| Rejected request reported by a caller | Nothing inside the system; the caller corrects the request (`R-4`) | The caller's route is expected to be published | Repository owner, as a feature request |

The ladder has three rungs at most because the system offers nothing for a fourth: there is no redundancy to fail over to, no configuration to roll back, no data to reconcile and no second instance to promote. Recovery is a relaunch, and the only escalation that changes the system is an escalation to whoever may edit `server.js`.

#### 6.5.4.3 Runbooks

No runbook is tracked. The table below is the complete set of procedures the system's signals support, written from the verified behaviour in §5.4.3.3 and §6.1.4.1; each row names the detection that starts it and the outcome that closes it.

**Table 6.5.4-D — Runbooks supported by the observable signals.**

| Runbook | Detection | Steps | Verified outcome |
|---|---|---|---|
| `RB-1` Free the port and relaunch (`R-1`) | Exit `1` with `EADDRINUSE` in stderr and no readiness line | Stop the process holding `127.0.0.1:3000`; run `node server.js`; await the 41-byte readiness line | A launch after the port was released printed the line and served both paths |
| `RB-2` Install the dependency (`R-2`) | Exit `1` with `Cannot find module 'express'` | From the repository root run `CI=true npm install --no-package-lock`; relaunch; await the readiness line | Exit `0`, 68 packages installed, `express 5.3.0`, tracked lockfile unchanged |
| `RB-3` Relaunch a stopped or crashed process (`R-3`) | Probe refused (`curl` exit `7`), or exit `143`/`130` / a crash stack on stderr | Confirm `node_modules/` is present and port `3000` is free; run `node server.js`; assert both replies | Verified across repeated starts; a restart is safe because nothing is persisted |
| `RB-4` Confirm the reply contract (`F-001-RQ-001`, `F-002-RQ-001`) | Any doubt about the service state, or a `200` whose body is wrong | Assert `200`, `text/plain`, 14 bytes and `Hello, World!` on `/`; 13 bytes and `Good evening` on `/good-evening` | Both replies are the only correctness assertion the system can be probed for |
| `RB-5` Diagnose dispatch without changing the code | A request that should have matched is answering `404` | Relaunch with `DEBUG=router,finalhandler`; read the dispatch and `finalhandler default 404` lines on stderr — the path is echoed, the status is implied | Verified: one `router dispatching GET <path>` line per request, plus `finalhandler default 404` for unmatched paths |
| `RB-6` Close a rejected request (`R-4`) | Caller reports `400`, `431`, `408` or `404` | Nothing inside the system: confirm both published paths still answer `200`, then have the caller correct or re-send | Process stayed healthy with stdout at one line after every rejection class |

Three points about executing these runbooks are recorded because the system gives no help with any of them. First, `npm ci` is never the install step: the tracked lockfile records only the root package, so it fails with `EUSAGE` (`E-13`). Second, no runbook can drain connections: there is no signal handler and no `server.close`, so a stop cuts in-flight replies (`E-11`). Third, each runbook should capture the same three artefacts before acting, because nothing else survives — the exit status, the stderr text, and whether the readiness line was present.

#### 6.5.4.4 Post-Mortem Processes

No post-mortem process, incident register, template or timeline record exists. Nothing in the process can supply one: a request leaves no trace, a rejection leaves no trace, and a restart leaves only a fresh readiness line whose absence of a timestamp prevents ordering against anything.

The nearest existing practice is delivery-level rather than incident-level. The Project Guide's Divergences table records two design divergences in the delivered change — the readiness listener attached to `server.once('listening')` instead of an `app.listen` callback, and `HEAD`, `OPTIONS`, case variants and trailing-slash variants answered `200` — with the reason each arose and the action each needs. The Value Report records the verification counts for that change as 9 reviews, 8 test runs and 1 issue found. Both are reviews of a change, not reviews of an incident, and no artefact of either kind exists for the running service.

**Table 6.5.4-E — The minimum a post-mortem could be built from, and where each item comes from (recommended).**

| Post-mortem input | Available source | Gap |
|---|---|---|
| What happened and when | The observer's own detection time, plus the process's exit status | The process carries no timestamp on any of its own output |
| Last known good state | The last passing probe result and the last readiness line the observer captured | Nothing is retained by the service |
| Fault classification | `E-1` to `E-14` in §5.4.3.1, identified from exit status and stderr | Request-time classes are visible only if the caller reported them |
| Corrective action | Git history and the delivery documents; the runbook applied from Table 6.5.4-D | No incident record is written anywhere by anything |

#### 6.5.4.5 Improvement Tracking

No tracker, backlog or issue reference exists in the repository, and no telemetry feeds one. The standing improvement list is the four open decisions the Project Guide records for this delivery, each of which is an observability gap as much as a delivery gap.

**Table 6.5.4-F — Gaps an improvement process would track, with the evidence behind each.**

| Gap | Evidence | Effect today | Suggested action |
|---|---|---|---|
| No automated guard on either reply | `npm test` prints `Error: no test specified` and exits `1`; no linter or type checker is tracked | A later edit to `server.js:11` or `server.js:17` can break the contract without anything failing | Add a check that asserts both replies — the only signal available without instrumentation |
| No health or status path | 15 candidate paths all return framework `404` (§6.5.3.1) | A live-but-wrong instance cannot be told from a healthy one | Treat both published paths as the probe targets and assert the body, or publish a status path as a deliberate design change |
| No supervision or start mechanism | No start script, service unit or container definition; host and port are literals | A stop or crash leaves the service down, and the outage is visible only as `ECONNREFUSED` at the caller | Decide how the server is started, supervised and reached (Project Guide §3) |
| Dependency version unpinned | `package-lock.json:1-13` records no `express` entry, so each install resolves the newest 5.x | Two instances built from the same manifest can differ, and `npm ci` fails (`E-13`) | Regenerate the lockfile, or record the no-lockfile install path as the standard |
| No per-request record of any kind | `req` is never read; stdout stays at 41 bytes across 520+ requests | An incident can be reconstructed only from what the caller retained | If records are ever required, the `debug` namespaces are the only lever today, and they need the launch environment to set `DEBUG` |

The last row is the honest boundary of this section: every improvement above is a code or delivery change in a branch whose governance instruction is "Do not touch!" (`README.md:2`, `C-001`), so improvement tracking here is a list handed to the repository owner rather than a process the system can run.


### 6.5.5 Monitoring Diagrams

The three diagrams below are the ones this section requires. Because no monitoring architecture exists, each records what the system actually emits and which instrumentation is absent, so that a reader can see the whole observable surface of the service in one place. Dashed edges mark paths that do not exist; the reading notes identify which nodes are real.

#### 6.5.5.1 Monitoring Architecture Diagram

**Diagram 6.5.5-A — Monitoring architecture: the process's whole observable surface, the external observer, and the absent instrumentation.**

```mermaid
flowchart LR
    subgraph ProcessBoundary["One Node.js process - CMP-1 to CMP-5"]
        Listener["CMP-1 listener<br/>127.0.0.1:3000"]
        Router["CMP-2 router<br/>CMP-3 handlers"]
        Reject["CMP-4 finalhandler 404"]
        Ready["CMP-5 readiness notifier"]
    end

    subgraph ObserverSide["External observer - nothing here is in the repository"]
        Probe["HTTP probe<br/>status, media type, body asserted"]
        StdoutCap["stdout capture"]
        ErrCap["exit status and stderr capture"]
        DebugCap["stderr capture<br/>only when DEBUG is set at launch"]
        HostObs["host observation<br/>RSS, threads, descriptors"]
    end

    subgraph Absent["Instrumentation that does not exist"]
        NoMetric["No counter, gauge or histogram<br/>/metrics answers 404"]
        NoAgent["No agent, exporter or collector"]
        NoSpan["No span, trace context or request id"]
        NoRule["No alert rule, channel or paging target"]
        NoBoard["No dashboard definition"]
    end

    Probe -->|"GET / or /good-evening"| Listener
    Listener -->|"200 text/plain, 14 or 13 bytes"| Probe
    Listener -->|"unmatched path or method"| Reject
    Reject -->|"404 text/html with CSP and nosniff"| Probe
    Ready -->|"41-byte line, once per process lifetime"| StdoutCap
    Router -->|"exit 1 and stderr stack on a fatal start"| ErrCap
    Router -->|"debug namespace lines when enabled"| DebugCap
    HostObs -->|"footprint of the running process"| Listener
    Listener -.->|"no metric path exists"| NoMetric
    Listener -.->|"no egress connection exists"| NoAgent
    Router -.->|"no request identifier is generated"| NoSpan
    Reject -.->|"nothing is recorded"| NoRule
    Probe -.->|"no dataset to bind to"| NoBoard
```

Reading notes. The solid edges on the left are the complete set of channels out of the service: HTTP replies to a caller or prober, one 41-byte line on stdout, an exit status with a stderr stack on a fatal start, framework debug lines that appear only when the launch environment enables them, and a footprint the operating system attributes to the process. Nothing crosses from the process to the `Absent` group as a signal; the dashed edges record what has no counterpart, which is why the observer column is the only place any of these figures can be collected. The `router` node is drawn as the source of the exit status because the fatal paths (`E-1`, `E-2`) occur during module load and the bind, before any handler runs.

#### 6.5.5.2 Alert Flow Diagram

**Diagram 6.5.5-B — Alert flow: two detection families, one delivery channel, and the runbooks that close them.**

```mermaid
flowchart TB
    Trigger["A fault or a wrong reply occurs"] --> SelfQ{"Does the process observe it itself?"}

    SelfQ -->|"fatal start only"| Fatal["E-1 or E-2: exit 1, stderr stack, no readiness line"]
    SelfQ -->|"request time"| ExternalOnly["Visible only at the caller: refused connection, 404, 400, 431, 408, wrong body"]

    Fatal --> CapQ{"Are stderr and exit status captured at launch?"}
    CapQ -->|"no"| Silence["No record anywhere<br/>silence is the only signal"]
    CapQ -->|"yes"| Known["Operator identifies the fault class from the stderr text"]

    ExternalOnly --> RuleQ{"Is an external probe or rule configured?"}
    RuleQ -->|"no"| CallerOnly["The caller alone knows"]
    RuleQ -->|"yes"| Detected["Monitor records the failed assertion"]

    Known --> Channel["Delivery channel: the console or log file of the launching process<br/>no webhook, pager, credential or severity mapping exists"]
    Detected --> Channel
    Channel --> Runbook["Runbook selected from Table 6.5.4-D: RB-1 to RB-6"]
    Runbook --> Recover["R-1 free port, R-2 install dependency, R-3 relaunch, R-4 caller corrects"]
    Recover --> Verify["Verify: readiness line plus both reply contracts"]
    Verify --> Close["Close: nothing is retained by the service<br/>the observer's log is the whole record"]
```

Reading notes. The fork at the top is the routing fact of this system: the process observes only its own start, and every request-time condition is known only to the party that made the request, because the runtime's `400`, `431` and `408` and the framework's `404` are produced without project code running (§5.4.3.1). The two dead ends are the ordinary outcome today — a failed launch whose stderr nobody captured leaves no trace at all — and neither dead end has an edge back, because nothing in the repository detects a missing process. The single `Channel` node is the whole of the delivery mechanism: whoever launched the process, or whoever reads its captured output. No step in this diagram is automated, and the last node is a statement of absence rather than a component.

#### 6.5.5.3 Dashboard Layout Diagram

**Diagram 6.5.5-C — Dashboard layout: three rows of panels with a real data source, and a fourth row that must render as unavailable.**

```mermaid
flowchart TB
    subgraph RowAvailability["Row 1 - availability, sourced from the probe and captured stdout"]
        P1["Liveness<br/>source: external probe, last result"]
        P2["Last readiness line<br/>source: captured stdout"]
        P3["Restarts per hour<br/>source: readiness-line count"]
    end

    subgraph RowCorrectness["Row 2 - correctness, sourced from probe assertions"]
        P4["Reply contract on /<br/>expect 200, text/plain, 14 bytes"]
        P5["Reply contract on /good-evening<br/>expect 200, text/plain, 13 bytes"]
        P6["Rejections observed<br/>source: probe-observed 404 only"]
    end

    subgraph RowPerformance["Row 3 - latency and footprint, sourced from probe timing and the host"]
        P7["Request latency p95<br/>source: probe timing"]
        P8["RSS and open descriptors<br/>source: host /proc"]
        P9["Startup to readiness<br/>source: spawn timestamp to readiness line"]
    end

    subgraph RowUnavailable["Row 4 - panels with no data source, must render as unavailable"]
        P10["Server error rate<br/>no source: no 5xx path exists"]
        P11["Request volume inside the service<br/>no source: nothing is recorded"]
        P12["Trend beyond observer retention<br/>no source: the process keeps no history"]
    end
```

Reading notes. Every panel in rows 1 to 3 is an external measurement: the probe's own results, the captured stdout of the launch, or figures the host reports about the process. Row 4 exists so that the dashboard states what it cannot show — a panel with no source must read as unavailable rather than as a zero, because the process publishes no figure a chart could plot (§6.5.2.5). The three rows with sources are also the only panels an alert rule can be attached to, which is why the threshold matrix of Table 6.5.2-G names exactly these signals: probe outcome, readiness-line presence and count, reply contract, latency and footprint.


### 6.5.6 References

**Repository files cited as evidence.**

- `server.js` — the entire runtime surface: the single `express` import (line 1), the `hostname` and `port` literals (lines 3-4), the two `app.get` registrations and their literal replies (lines 8-18), the bind that retains the server handle (line 20), and the one-shot `listening` listener holding the only log statement in the system (lines 22-24).
- `package.json` — package identity, the `author` field `hxu` (line 9), the absent `engines` and `start` entries, the placeholder `test` script (line 7), and the single declared dependency `express ^5.0.0` (lines 11-13), which rules out any telemetry, logging, metrics or alerting library.
- `package-lock.json` — `lockfileVersion` 3 with only the root package entry (lines 6-12), establishing that no `express` version is pinned and that `npm ci` fails (`E-13`).
- `README.md` — project name `hao-backprop-test` (line 1) and the "test project for backprop integration. Do not touch!" instruction (line 2) behind change-control boundary `C-001`.
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the four open delivery decisions (§3), including how the server is started, supervised and reached, and the two recorded divergences (§4) used in §6.5.4.4.
- `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the verification counts (9 reviews, 8 test runs, 1 issue found) quoted in §6.5.4.4.
- `blitzy/documentation/Technical Specifications.md` — the reference copy of the specification written against the pre-Express revision; used only for change control, never as evidence of current behaviour.
- Repository root — confirmed by directory listing to hold four tracked files plus `blitzy/`, with no monitoring, CI, container, infrastructure or configuration file of any kind.

**Framework and runtime sources in the installed dependency tree (express 5.3.0, 68 top-level packages, resolved in an isolated copy so the tracked lockfile stayed unchanged).**

- `node_modules/express/lib/application.js` — Express's default configuration, including `enable('x-powered-by')`, the `env` setting read from `process.env.NODE_ENV` (line 91), the boot debug line (line 107) and the per-setting debug line (line 357); the `app.listen` wrapper that registers a trailing callback on the server's `error` event as well as `listening` (lines 597-606).
- `node_modules/express/lib/view.js`, `node_modules/router/index.js`, `node_modules/router/lib/layer.js`, `node_modules/router/lib/route.js`, `node_modules/finalhandler/index.js` — the `debug` namespaces `express:view`, `router`, `router:layer`, `router:route` and `finalhandler`, and `finalhandler`'s `debug('default %s', status)` line (line 110) plus its `env`-sensitive error-message path (line 160).
- `node_modules/debug/src/node.js` — the debug output sink: `process.stderr.write` (line 194), ISO-8601 timestamps when stderr is not a TTY (line 186), humanised relative offsets with colour codes on a TTY (line 176).
- `node_modules/express/lib/response.js` — `depd` deprecation reporting, required only by the response prototype; never triggered by the handlers, which use `res.statusCode`, `res.setHeader` and `res.end`.

**Version-control evidence.**

- Branch `abk-8313-qa` at `efe3107` — the documented state and the subject of every statement in this section.
- Commits `296f9d0`, `59dcfa5` and `a36702e` — the three change commits behind the Express migration, the second published route and the bind-gated readiness line that makes "no readiness line" a reliable negative signal.
- `origin/Fllow-branch` at `9a12e26` — the predecessor 14-line `node:http` server, which establishes that the loopback coordinates and the `Hello, World!` reply predate the change.

**Published sections cross-referenced by this section.**

- Section 2.4 (Implementation Considerations) — constraints `C-001`, `C-002`, `C-010` and assumption `A-002`.
- Section 3.4 (Third-Party Services) — the npm registry as the only external endpoint, with no runtime egress.
- Section 3.5 (Databases & Storage) — no data store, cache or session state, so no data-derived metric exists.
- Section 3.6 (Development & Deployment) — toolchain versions, absence of CI and containerisation, and the verified run procedure.
- Section 4.1 (System Workflows) — error states `E-1` to `E-14`, recovery procedures `R-1` to `R-4` and decision points `D-1` to `D-10`.
- Section 5.1 (High-Level Architecture) and Section 5.2 (Component Details) — components `CMP-1` to `CMP-7`, boundaries `B-1` to `B-5` and the per-component interfaces.
- Section 5.3 (Technical Decisions) — decision `AD-7`, readiness from `server.once('listening')`.
- Section 5.4 (Cross-Cutting Concerns) — §5.4.1 observability, §5.4.2 logging and tracing, §5.4.3 error ownership and recovery, §5.4.4 `X-Powered-By` and the reflected `404` page, §5.4.5 the absence of any performance target, and §5.4.6 manual recovery.
- Section 6.1 (Core Services Architecture) — the single-service topology, the blocked scale-out paths and the absence of failover or degradation policies that bound what any monitor can observe.

**Verification evidence supporting statements in this section.**

- Probes against an isolated copy of `server.js` with `express 5.3.0` installed (Node.js v22.23.5, npm 11.21.3; the tracked checkout was left untouched): startup stdout 41 bytes, stderr 0 bytes, launch-to-readiness 76 to 90 ms over three runs; stdout still 41 bytes and stderr 0 bytes after 300 + 100 sequential, 100 concurrent and 20 fresh-connection requests.
- Fifteen candidate paths probed — `/health`, `/healthz`, `/metrics`, `/status`, `/ready`, `/live`, `/readiness`, `/liveness`, `/readyz`, `/livez`, `/-/health`, `/-/ready`, `/debug`, `/version`, `/actuator/health` — each returning `404`, `text/html; charset=utf-8` with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`; `HEAD` and `OPTIONS` on `/health` also `404`.
- Latency measured as a 0.15 ms median, 0.60 ms p95 and 8.96 ms maximum over 300 requests on `/`; 0.12 ms median over 100 on `/good-evening`; 0.21 ms median on fresh connections; 100 concurrent requests all `200` in 15 ms wall time.
- Fatal-start and shutdown behaviour: a second instance exits `1` with a 626-byte stderr report and empty stdout; `SIGTERM` exits `143` and `SIGINT` `130` with no output; a stopped process yields connection refused (`curl` exit `7`).
- Framework diagnostics: `DEBUG=express:*` produced 13 stderr lines (1,013 bytes) with ISO-8601 timestamps; `DEBUG=router,finalhandler` produced one dispatch line per request plus `finalhandler default 404` for the unmatched path; `NODE_ENV=production` changed the `env` and `view cache` boot settings and left the `404` reply byte-identical.
- Footprint and lifecycle: `VmRSS` 64,828 kB, `Threads` 7, 22 open descriptors at idle; `node --check server.js` exits `0`; `npm test` prints `Error: no test specified` and exits `1`; `npm ls --depth=0` reports `UNMET DEPENDENCY express@^5.0.0` because the checkout carries no `node_modules/`.
- Exhaustive text sweep of `server.js`, `package.json`, `package-lock.json` and `README.md` for metrics, dashboards, alerting, tracing, logging, health, SLA and lifecycle vocabulary — the only two matches are `console.log` at `server.js:23` and the placeholder script's `exit 1` at `package.json:7`, confirming that every mechanism recorded as absent here is absent from the code rather than merely undocumented.

No external web source was consulted for this section; every statement rests on the repository files, the framework sources in the installed dependency tree, and the verification results recorded above.


## 6.6 Testing Strategy

### 6.6.1 Applicability Determination

**Detailed Testing Strategy is not applicable for this system.** The repository contains no test file, no test framework, no linter, no type checker and no pipeline, and the system under test is a single 24-line module that answers two paths with two constants (`server.js:1-24`). What follows states the absence with evidence, names the basic approach that does apply, and then uses the remaining sub-sections of Section 6.6 to describe that approach at the depth the system can support. Statements about tooling that does not exist are labelled **recommended** and never read as a description of the delivered branch.

#### 6.6.1.1 Basis for the Determination

| Reason the strategy is not applicable | Evidence |
|---|---|
| No test code of any kind exists | `git ls-files` lists seven tracked files — `README.md`, `package.json`, `package-lock.json`, `server.js` and three documents under `blitzy/documentation/` — and none is a test, fixture, spec or stub |
| The only test command exits `1` by design | `package.json:7` is `echo "Error: no test specified" && exit 1`; `npm test` prints `Error: no test specified` and exits `1` (verified) |
| No framework, assertion library or coverage tool is declared or installed | `package.json:11-13` declares `express ^5.0.0` as its only dependency and has no `devDependencies`, `peerDependencies` or `optionalDependencies` key; no `node_modules/` exists in the checkout |
| No quality gate exists to attach a suite to | No `.github/workflows`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci` or other pipeline file is tracked (§3.6.4); the only check available is `node --check server.js`, which exits `0` (verified) |
| The behaviour to be trusted is two constants, not logic | Each handler performs three literal writes and reads no property of `req` (`server.js:8-18`); there is no branch, loop, I/O call, timer, retry or state in the module |
| The system is scoped to stay unmodified | `README.md:2` — "test project for backprop integration. Do not touch!" (constraint `C-001`) |

Three consequences follow for anyone reading this section. A coverage percentage over a module with no conditional branch measures whether the file was loaded, not how well it was exercised. A mocking strategy would have nothing to substitute: the only collaborator is the `express` router, and no outbound call, data store or third-party client exists to replace (§3.4.1, §3.5). And an end-to-end journey is the same two requests the acceptance criteria in §2.2 already assert, because the system's entire external surface is one socket and two routes (`CMP-1`, `CMP-2`, `CMP-3`).

#### 6.6.1.2 Test Assets as Built

| Asset | State in the branch | Evidence |
|---|---|---|
| Test files | None | `git ls-files`; no `test/`, `tests/`, `__tests__/`, `*.test.js` or `*.spec.js` path exists |
| Test runner | None installed | `package.json:11-13`; no `jest`, `mocha`, `vitest`, `tap`, `ava` or `supertest` entry anywhere |
| Coverage tool | None | Same manifest; no `c8`, `nyc` or `istanbul` entry |
| Test script | Placeholder that fails | `package.json:7`; verified exit `1` |
| Fixtures, seeds, golden files | None | No data file, JSON fixture or recorded response exists in the tree |
| Linting or type checking | None | No linter dependency and no configuration dotfile is tracked |
| CI job that runs tests | None | §3.6.4; no pipeline definition exists |
| Verification actually performed for the delivery | Manual: a syntax check, a dependency install and repeated runs of the server against both routes | `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` records "0 tests pass: the repository has no test suite" against each completed item |

The Project Guide records the same position as an open, non-blocking decision — "Decide whether to add an automated check for `server.js` and `package.json`, in the form of a test suite, a linter or a type check" — rated Low priority, with the stated consequence that a later edit to either reply can break the contract without anything failing in the repository (`C-004`, `C-007`).

#### 6.6.1.3 The Basic Approach That Applies

The approach the branch supports is a **zero-dependency contract suite**: Node.js's built-in test runner (`node:test`) with `node:assert/strict` and the built-in `fetch`, executing a spawned `node server.js` child process and asserting the three observable outcomes. It adds no package, so it leaves `F-006-RQ-001` ("`package.json` declares `express` as its only dependency and declares no development dependency") intact, and it leaves the tracked `package-lock.json` byte-identical (`F-006-RQ-002`).

That this works was verified on an isolated copy outside the checkout with Node.js `v22.23.5`: a single test file that spawns `server.js`, waits for the 41-byte readiness line, and asserts `GET /`, `GET /good-evening` and `GET /nope` passed in 228 ms and exited `0`. The mechanics, the three traps found while verifying it, and the example patterns are in §6.6.2.

| Test level | Applicability | What it resolves to for this system |
|---|---|---|
| Unit | Thin, applicable | The units are three statements per handler plus the bind and the readiness listener; they are only reachable through HTTP, so a unit test becomes a request assertion (§6.6.2.1) |
| Integration | Applicable, and primary | The integration boundary is the loopback socket: a real listener, a real request, a real reply (§6.6.2.2) |
| End-to-end | Applicable only as the contract suite | No UI, no browser, no persistence and no second service exists, so an E2E journey collapses to the same three requests (§6.6.2.3) |
| Performance | Not applicable as a requirement | No performance, availability or throughput target exists in the repository (`C-010`, §5.4.5); measurements are baselines only |
| Security | Applicable as assertions only | There is no authentication, session, token, role or input parsing surface to test (§6.4.1); what can be asserted is confinement, rejection and header shape (§6.6.5) |
| UI automation, cross-browser | Not applicable | The system serves no HTML, no asset and no script; both replies are `text/plain` literals (`server.js:11, 17`) |

#### 6.6.1.4 What a Full Strategy Would Require

| Prerequisite | Why it is absent | What adding it would change |
|---|---|---|
| A test framework or coverage dependency | No `devDependencies` are declared | It would contradict `F-006-RQ-001` as published and widen the unpinned install (§3.3) |
| A `test` script that runs a suite | `package.json:7` is npm's placeholder and exits `1` | It would rewrite a tracked file the README asks not to touch (`C-001`) |
| A pipeline to run the suite on every change | No CI configuration exists (§3.6.4) | It would add the delivery's first automation artefact; the install step would have to use `CI=true npm install --no-package-lock`, since `npm ci` fails (`E-13`) |
| A reproducible dependency tree | `package-lock.json` records no `express` entry, so each install resolves the newest 5.x | Regenerating the lockfile is the open install decision in Project Guide §3 and would satisfy `F-006-RQ-003` |

Every item in that table is a delivery change to a repository whose governance instruction is "Do not touch!" (`README.md:2`), which is why §6.6 describes the approach that fits the branch rather than prescribing a toolchain the branch does not have.


### 6.6.2 Testing Approach

The strategy this system supports has one effective level, because the system has one unit. `server.js` exports nothing — requiring it in a process returns an empty export object (verified: `Object.keys(require('./server.js'))` → `[]`) — so no function can be called in isolation, and the smallest thing that can be exercised is the process itself, observed through its socket, its one stdout line and its exit status. Every level below therefore collapses onto the same black-box probe: start `node server.js`, await the readiness line, assert the reply, stop the process.

**Table 6.6.2-A — Requested test level, what it collapses to here, and the observable it asserts.**

| Level | Collapses to | Asserted observable | Requirement |
|---|---|---|---|
| Unit | One HTTP request per handler | Status, media type and body of `/` and `/good-evening` | `F-001-RQ-001`, `F002-RQ-001` |
| Integration | One request per rejection class | `404` from the framework for unmatched path and method | `F-003-RQ-001`, `F-003-RQ-002` |
| End-to-end | One launch-to-reply run | Readiness line on stdout, empty stderr, exit status, then both replies | `F-005-RQ-001`, `F-004-RQ-001` |

#### 6.6.2.1 Unit Testing

**Testing frameworks and tools.** The branch declares none (`package.json:11-13`), and adding one would contradict `F-006-RQ-001`, which records that `package.json` declares no development dependency. The toolset that does apply is the runtime's own, available in every Node.js version the dependency floor admits (`express@5.3.0` requires Node.js `>= 18`) and verified present on the host's Node.js `v22.23.5`.

**Table 6.6.2-B — Test tooling available without adding a dependency.**

| Tool | Role in the suite | Status in the branch |
|---|---|---|
| `node:test` | Runner: discovery, execution, TAP output, `--test-concurrency`, `--experimental-test-coverage` | Built into Node.js; verified available (`require('node:test')`) |
| `node:assert/strict` | Assertions on status, media type and body | Built into Node.js; verified available |
| `fetch` (global) | HTTP client; no `supertest` or other helper is needed for a two-route service | Built into Node.js; verified available |
| `node:child_process` `spawn` | Launches `server.js`, captures stdout, stderr and exit code | Built into Node.js |
| `node --check server.js` | Syntax gate; the only check the repository has today | Exits `0` (verified) |
| `npm test` | Not usable as a gate — the placeholder prints `Error: no test specified` and exits `1` | `package.json:7`; verified |

**Test organization structure.** Node.js's runner discovers files under a `test/` directory and files named `*.test.js` by default; two files placed in `test/` were both discovered and executed without configuration (verified). The structure follows the requirement identifiers rather than the source layout, because the source has one file and the requirements have six features.

**Table 6.6.2-C — Recommended test organization, keyed to the published requirement identifiers (recommended; no such directory exists in the branch).**

| Path | Requirement IDs | What each test asserts |
|---|---|---|
| `test/home-contract.test.js` | `F-001-RQ-001` to `003` | `200`, `text/plain`, 14-byte `Hello, World!\n`; identical reply with a query string and with request headers |
| `test/second-route.test.js` | `F-002-RQ-001`, `F-002-RQ-003` | `200`, `text/plain`, 13-byte `Good evening\n`; identical reply with a query string |
| `test/rejection.test.js` | `F-003-RQ-001`, `F-003-RQ-002` | `404` for an unpublished path; `404` for `POST`, `PUT` and `DELETE` on a published path |
| `test/startup.test.js` | `F-004-RQ-001`, `F-004-RQ-002`, `F-005-RQ-001` to `003` | The 41-byte readiness line, empty stderr, exit `1` on a held port, one line after traffic |
| `test/install-path.test.js` | `F-006-RQ-002`, `F-006-RQ-003` | The install that leaves the lockfile unchanged; the `npm ci` path that currently fails (`E-13`) |

**Mocking strategy.** Nothing is mocked, and three of the usual mocking motivations do not exist in this branch: there is no outbound call to intercept (`server.js:1` requires only `express`), no data store to substitute (§3.5), and no clock or randomness to make deterministic. Mocking the `express` router would delete the subject of `F-003`, whose `404` is produced by `finalhandler` and not by project code. The single test double worth naming is a raw `net` socket, used only to send framing the HTTP client cannot produce — a malformed request line and an oversized header block — and it replaces the client, never the server.

**Table 6.6.2-D — Collaborator, whether to substitute it, and the reason.**

| Collaborator | Substitute | Reason |
|---|---|---|
| Express router and default `404` handler | None — must be real | Route matching, `OPTIONS` handling and the `404` body are the behaviour under test (`F-003`) |
| Loopback socket | None — must be real | The literal `127.0.0.1:3000` bind is itself a requirement (`F-004-RQ-001`) |
| HTTP client | `fetch` for well-formed requests; raw `net` socket for malformed framing | Framing rejections (`400`, `431`) are unreachable through a conforming client |
| Filesystem, database, remote service, clock | Not applicable | None is used by the module; no module-substitution seam exists, since `server.js` exports nothing and reads no configuration |

**Code coverage requirements.** No coverage tool is installed and no target is recorded; `package.json` carries no coverage script and `package-lock.json` resolves no package that could provide one. Measuring coverage of `server.js` without a dependency turns out to be constrained by the module's own shape, and all four outcomes below were observed while verifying this section.

**Table 6.6.2-E — Coverage measurement attempted with the runtime's own facilities, and what each attempt produced.**

| Attempt | Observed result | Cause |
|---|---|---|
| Child-process suite under `node --test --experimental-test-coverage` | Coverage table lists the test file only (82.61% line on a 22-line test); no `server.js` row | The reporter covers modules loaded in the runner process; `server.js` ran in a child |
| Requiring `server.js` inside the runner process | Test passed, then the run never exited — killed at 45 s | The listener keeps the event loop alive and the module exports nothing, so there is no handle to close |
| Same, with `after(() => process.exit(0))` | Run exits `0`; coverage table is not printed | `process.exit` truncates the reporter before it writes |
| `NODE_V8_COVERAGE` on a spawned child stopped with `SIGTERM` | No report written | V8 coverage flushes on graceful exit; the server has no signal handler and no `server.close` (`E-11`) |
| `NODE_V8_COVERAGE` on a script that requires the module, exercises both routes and ends with `process.exit(0)` | Report written; `server.js` present with all four functions at count `1` | `process.exit` flushes the V8 coverage buffer |

The recommended target is therefore behavioural rather than numeric: **every one of the six observable outcomes listed in Table 6.6.2-F asserted by at least one test**. Where a line-coverage figure is demanded by an external gate, the honest reading is that `server.js` has four functions and no conditional branch, so it reaches 100% function and line coverage the first time both handlers, the bind and the readiness listener run — and that figure is obtainable without a dependency only through the raw `NODE_V8_COVERAGE` path in the last row of Table 6.6.2-E.

**Table 6.6.2-F — The complete set of observable outcomes a suite can assert.**

| Outcome | Expected value | Requirement |
|---|---|---|
| Reply on `/` | `200`, `text/plain`, body `Hello, World!\n` (14 bytes) | `F-001-RQ-001` |
| Reply on `/good-evening` | `200`, `text/plain`, body `Good evening\n` (13 bytes) | `F-002-RQ-001` |
| Unmatched path | `404`, `text/html; charset=utf-8`, body matching `Cannot GET <path>` | `F-003-RQ-001` |
| Non-`GET` method on a published path | `404` | `F-003-RQ-002` |
| Startup on a free port | One 41-byte stdout line `Server running at http://127.0.0.1:3000/\n`, stderr empty, exit `0` on stop | `F-005-RQ-001` |
| Startup on a held port | Exit `1`, `EADDRINUSE` on stderr, stdout empty | `F-005-RQ-002` |

**Test naming conventions.** Names carry the requirement identifier so a failing test names the broken contract, and state the observable rather than the code path.

**Table 6.6.2-G — Recommended naming conventions (recommended; no test file exists in the branch).**

| Element | Pattern | Example |
|---|---|---|
| Test file | `<contract>.test.js` under `test/` | `test/home-contract.test.js` |
| Test case | `<requirement id> <observable outcome>` | `test('F-001-RQ-001 GET / returns 200 text/plain and Hello, World!')` |
| Helper | Verb-first, no requirement identifier | `startServer()`, `waitForReadiness(child)`, `stopServer(child)` |
| Assertion | Strict comparison against the literal, no custom message | `assert.equal(await res.text(), 'Hello, World!\n')` |

**Test data management.** There is no fixture, seed or golden file, and none is needed: the entire dataset is three constants and one length rule, all published in the repository itself. Nothing is written by a test and nothing needs cleaning up; the only mutable resources are the port and, at install time, `node_modules/`.

**Table 6.6.2-H — The whole test dataset, with its source.**

| Datum | Value | Source |
|---|---|---|
| Home body | `Hello, World!\n` — 14 bytes, one trailing `0x0A` | `server.js:11` |
| Second-route body | `Good evening\n` — 13 bytes | `server.js:17` |
| Rejection body shape | `text/html; charset=utf-8`, length `138 + path length`, containing `Cannot GET <path>` | `finalhandler` default reply; `/nope` measured at 143 bytes |
| Readiness line | `Server running at http://127.0.0.1:3000/` — 41 bytes with newline | `server.js:23`; measured 41 bytes on stdout, 0 bytes on stderr |

Two cautions belong with the dataset. Media type must be asserted as exactly `text/plain`: the handlers use `res.setHeader`, which does not append a charset, so an assertion expecting `text/plain; charset=utf-8` fails. And no test should assert the `Date`, `Connection` or `Keep-Alive` headers — the first is the host clock at one-second resolution and the other two are runtime transport defaults, not contract.

```js
const child = spawn(process.execPath, ['server.js'], { stdio: ['ignore', 'pipe', 'pipe'] });
await waitForReadiness(child);                       // resolves on the 41-byte stdout line, 5 s timeout
assert.equal(await (await fetch('http://127.0.0.1:3000/')).text(), 'Hello, World!\n');
```

This three-line pattern is the whole of the unit level for this system, and it is what was executed to verify Table 6.6.2-F: a single file in `test/` written in this shape passed in 228 ms and exited `0`.

#### 6.6.2.2 Integration Testing

**Service integration test approach.** The integration boundary is the loopback socket identified by the two literals `127.0.0.1` and `3000` (`server.js:3-4`). Because the service has one process and no outbound call (`AD-2`), an integration test is a real client against a real listener: the suite spawns the module, waits for readiness, and issues requests over a real TCP connection on a reused keep-alive socket. No in-process mounting of the application is possible in any case — `server.js` exports neither the app nor the server handle.

**API testing strategy.** The contract is the route table (`CMP-2`, `CMP-3`), and the enumerated cases below are the whole of it. The `HEAD`, `OPTIONS`, case-variant and trailing-slash rows are the delivered behaviour under `C-009` and the second recorded divergence in Project Guide §4; a suite must assert them as they are today and be flipped deliberately if the reviewer resolves `F-003-RQ-003` the other way.

**Table 6.6.2-I — Integration cases, current expected outcome, and the requirement or constraint that fixes it.**

| Request | Current expected outcome | Fixed by |
|---|---|---|
| `GET /` | `200`, `text/plain`, 14 bytes | `F-001-RQ-001` |
| `GET /?a=1`, `GET /` with arbitrary headers | Identical to `GET /` apart from `Date` | `F-001-RQ-002` |
| `GET /good-evening` | `200`, `text/plain`, 13 bytes | `F-002-RQ-001` |
| `HEAD /` and `HEAD /good-evening` | `200`, `text/plain`, no body, no `Content-Length` | `C-009` (divergence 2) |
| `OPTIONS /good-evening` | `200`, `Allow: GET, HEAD`, 9-byte body `GET, HEAD` | `C-009` (divergence 2) |
| `/good-evening/`, `/GOOD-EVENING` | `200`, 13 bytes | `C-009` (divergence 2) |
| `GET /nope` and any other unpublished path | `404`, `text/html; charset=utf-8`, body contains `Cannot GET /nope` | `F-003-RQ-001` |
| `POST`, `PUT`, `DELETE` on `/good-evening` | `404` | `F-003-RQ-002` |
| Second launch while the first holds port `3000` | Exit `1`, `EADDRINUSE` on stderr, stdout empty | `F-005-RQ-002`, `E-1` |
| `PORT=4000 HOST=0.0.0.0` at launch | Bind still `127.0.0.1:3000`; port `4000` refuses | `F-004-RQ-002`, `C-002` |
| Malformed request line, or a 20 KB header block, over a raw socket | `400` and `431` with `Connection: close`, no project code involved | `E-3`, `E-4` |

**Database integration testing.** Not applicable: the system has no database, no cache, no file access and no session store, and nothing is read from or written to disk (§3.5, `AD-3`). There is no schema, migration, seed or transaction to test, and no test data to tear down.

**External service mocking.** Nothing to mock at runtime — the process opens no outbound connection (§3.4.1, `AD-2`). One external endpoint does exist in the system's life: the npm registry contacted at install time (`F-006-RQ-002`, assumption `A-004`). That call precedes the suite and must not be part of it, so a suite should assume `node_modules/` is present and skip, rather than attempt, any install. The two install-related cases are distinct and both observable: `CI=true npm install --no-package-lock` exits `0` and leaves the tracked lockfile byte-identical, while `npm ci` fails with `EUSAGE` (`E-13`, `F-006-RQ-003` — the open decision in Project Guide §3). If the registry is unreachable, the launch fails with `E-2` and no readiness line, which is the failure a suite reports when its prerequisite step was skipped.

**Test environment management.** The environment is one host, one Node.js runtime and one loopback port, and four properties of the branch constrain how the suite manages it.

**Table 6.6.2-J — Environment constraint, the failure it produces, and the management practice it requires.**

| Constraint | Failure if ignored | Management practice |
|---|---|---|
| Port `3000` is a literal with no override (`C-002`) | A second server exits `1` on `EADDRINUSE` and the waiting test fails with `no readiness line within 5 s` (observed) | Serialise the suite (§6.6.3), or run each job inside a private loopback with `unshare -rn`, the practice the Project Guide's run instructions already use |
| `node_modules/` is absent from the checkout | `E-2`: stderr `Cannot find module 'express'`, exit `1`, no readiness line | Install once per job with `CI=true npm install --no-package-lock`; never `npm ci` (`E-13`) |
| The process has no graceful shutdown (`E-11`) | An orphaned child holds the port for the rest of the job | Every test that starts a server must kill it in a teardown hook; the port is released as the process dies |
| No readiness before the bind completes (`AD-7`) | A request sent too early fails with a refused connection rather than a test failure to read | Gate every request on the 41-byte readiness line, never on a fixed sleep |

#### 6.6.2.3 End-to-End Testing

**E2E test scenarios.** The end-to-end journey has five steps and no user interface: install, launch, readiness, reply, stop. It is the same sequence the Project Guide's run instructions describe, and it is the only flow the system has (`P-1` to `P-3` in §4.1). The scenarios below are the complete set worth automating.

**Table 6.6.2-K — End-to-end scenarios, with the outcome each closes on.**

| Scenario | Steps | Pass criterion |
|---|---|---|
| `SC-E2E-1` Cold start and both replies | Install, launch, await readiness, request `/` then `/good-evening` | Both replies match Table 6.6.2-F; stdout holds exactly one line and stderr is empty |
| `SC-E2E-2` Rejection path | Launch, request `/nope`, then re-request `/` | `404` with the framework body, then `200` — the process stayed healthy |
| `SC-E2E-3` Held-port start | Launch a second instance while the first holds the port | Exit `1`, `EADDRINUSE` on stderr, no readiness line, first instance still answers |
| `SC-E2E-4` No output growth | Issue a burst of requests, then read the captured streams | stdout still 41 bytes, stderr 0 bytes (`F-005-RQ-003`) |
| `SC-E2E-5` Lockfile-preserving install | Install from a clean `node_modules` state | Exit `0`; `package-lock.json` unchanged (`F-006-RQ-002`) |

**UI automation approach.** Not applicable. The system serves no HTML document, no script, no stylesheet and no static asset; both published replies are `text/plain` literals (`server.js:11, 17`) and the only HTML the system can produce is the framework's own `404` page. There is no browser client, no DOM and no interaction to automate.

**Test data setup and teardown.** Setup is two steps: confirm `node_modules/` is present and confirm port `3000` is free. Teardown is one: kill the child process and wait for it to exit, which releases the socket immediately since the process has no drain (`E-11`). Nothing is seeded, nothing is written to disk, and no state survives a stop — the process is stateless per request and holds nothing across restarts (§5.4.6). A suite that needs the port freed between cases must do this per test rather than per file, because each test's child owns the single allowed listener (`C-006`).

**Performance testing requirements.** None recorded: no latency, throughput, availability or error-rate target exists in the repository (`C-010`, §5.4.5), and the error-rate dimension is degenerate because no `5xx` path is reachable (`E-14`). What a suite can defensibly assert is a startup budget and a smoke-level load, with the thresholds in §6.6.4 derived from the measured baselines in §6.5.3.2 rather than from a requirement. Two properties make latency assertions a poor fit for a pipeline: the measured handler cost is three synchronous literal writes (0.15 ms median), so a gate would measure the CI host rather than the service; and nothing in the process records a request, so every figure must be timed by the client.

**Cross-browser testing strategy.** Not applicable, for the same reason as UI automation: there is no browser-facing artefact. The only client-side variation the system admits is transport-level — HTTP/1.0 against HTTP/1.1, keep-alive reuse versus a fresh connection, and an off-host source address, which is refused (`E-10`).


### 6.6.3 Test Automation

No automation exists in the branch: no pipeline definition, no trigger, no test job, no report artifact and no failure handling. `npm test` is npm's placeholder and exits `1` by design (`package.json:7`, `C-004`). Everything below states the constraint each element of automation would inherit from the branch, and marks the configuration itself **recommended**.

#### 6.6.3.1 CI/CD Integration

There is no CI configuration of any kind — no `.github/workflows`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci` directory or other pipeline file is tracked (§3.6.4) — so an automated run would be the repository's first pipeline. Five constraints come directly from the code and the manifest, and each one forbids an otherwise-default choice.

**Table 6.6.3-A — Pipeline stage, the command the branch permits, and the failure it avoids.**

| Stage | Command | Failure it avoids |
|---|---|---|
| Runtime select | Pin Node.js `>= 18`; `v22.23.5` is the verified version | `package.json` declares no `engines`, so nothing fails fast on an unsupported runtime (`express@5.3.0` requires `node >= 18`) |
| Dependency install | `CI=true npm install --no-package-lock` | `npm ci` fails with `EUSAGE` because the lockfile records no `express` entry (`E-13`); a plain `npm install` rewrites the tracked lockfile (`C-003`) |
| Syntax gate | `node --check server.js` | The only check the repository has today; it exits `0` and is the whole build — no bundler, transpiler or type check exists |
| Quality gate | `node --test --test-concurrency=1` | `npm test` cannot serve as a gate: it prints `Error: no test specified` and exits `1` |
| Build and deploy | No stage exists to run | No build output, no `start` script, no service unit and no deployment manifest is tracked (`C-005`) |

#### 6.6.3.2 Automated Test Triggers

None exists. A pipeline's trigger set for this repository would be narrow because the whole system is two tracked source files, and a change to either is the only event that can alter behaviour.

**Table 6.6.3-B — Recommended trigger set (recommended; nothing is configured).**

| Trigger | Scope | Rationale |
|---|---|---|
| Push to `abk-8313-qa` or `main` | Full suite plus the syntax gate | Both branches carry `server.js`; `main` additionally carries `userService.js` at `edfc6e8`, which is outside this branch's scope |
| Pull request into `main` | Full suite; a failing run blocks the merge | Project Guide §3 makes reviewing and merging this branch the one release-blocking decision |
| Path filter on `server.js`, `package.json`, `package-lock.json` | Skip the suite when only `blitzy/documentation/**` or `README.md` changes | Documentation commits cannot alter the reply contract; three such commits exist in the history (`4bbe4a1`, `dc66697`, `8cd0011`) |
| Scheduled run | Not recommended | Nothing in the system changes between commits: no dependency is pinned, so a scheduled run would re-test the same code against a newly resolved `express` 5.x — a dependency-drift check, which is the lockfile decision of Project Guide §3 rather than a test |

#### 6.6.3.3 Parallel Test Execution

Parallel execution is available in the runner and blocked by the system. Node.js's test runner executes test files concurrently in separate processes by default, and each file that starts a server needs the single listener the branch permits (`C-002`, `C-006`). Both halves of that were observed.

**Table 6.6.3-C — Parallel execution, measured outcome, and the mechanism.**

| Arrangement | Outcome | Mechanism |
|---|---|---|
| Two test files, default concurrency | 1 pass, 1 fail: the second file reported `no readiness line within 5 s` | Its server exited `1` on `EADDRINUSE`; the request was never reached because the readiness gate failed first |
| Two test files, `--test-concurrency=1` | 2 pass, exit `0` | Serialised execution: each child released the port before the next started |
| Two jobs on one host, each in its own network namespace | Recommended: one suite per job | `unshare -rn` gives each job a private loopback, the practice the Project Guide's run instructions already use for the hardcoded `127.0.0.1:3000` |
| Two servers inside one file | Not supported | The same literal port; one listener per host is a property of the code, not of the runner |

The operational rule that follows is: serialise within a host, or isolate per job. tests within one file are sequential by default and must stay that way, and a suite should assert its own port availability before launching rather than assuming it.

#### 6.6.3.4 Test Reporting Requirements

No report exists today, since no suite runs. The built-in runner produces three formats, all verified on Node.js `v22.23.5`: TAP by default, a human-readable `spec` reporter (`--test-reporter=spec`) and a machine-readable `junit` reporter (`--test-reporter=junit`, emitting `<testsuites>` with one `<testcase>` per test). The recommended minimum for a pipeline is the default TAP or JUnit as a retained artifact plus the captured stdout and stderr of each launched server, because the readiness line and the `EADDRINUSE` diagnostic are the two signals that explain most failures.

**Table 6.6.3-D — Reporting element, source, and what it establishes.**

| Element | Source | What it establishes |
|---|---|---|
| Per-test pass or fail with duration | `node --test`, TAP or `spec` | Which requirement identifier failed, since test names carry the identifier (§6.6.2.1) |
| Machine-readable result set | `--test-reporter=junit` | A pipeline can read results without parsing TAP |
| Captured server stdout | The child's piped stdout, asserted in the test | The 41-byte readiness line — the only positive proof the bind succeeded (`AD-7`) |
| Captured server stderr and exit code | The child's piped stderr and `exit` event | Distinguishes `E-1` (port held) from `E-2` (dependency missing) when a test fails to start |

One reporting caveat was observed: when the child is spawned with `stdio: 'inherit'`, its readiness line appears in the report as a `#`-prefixed diagnostic line and the run still exits `0`. Capturing the streams instead keeps the report deterministic and lets the suite assert the readiness line's exact 41 bytes as `F-005-RQ-001` requires.

#### 6.6.3.5 Failed Test Handling

There is nothing to handle today. What a suite can do about a failure is narrow, because the system is deterministic: a request either matches one of two routes or is rejected by the runtime, and no `5xx` path exists (`E-14`). A failure therefore means the code, the environment or the port changed — never a random outcome.

**Table 6.6.3-E — Observed failure symptom, its cause, and the handling it requires (recommended).**

| Symptom | Cause | Handling |
|---|---|---|
| `no readiness line within 5 s` | The child exited `1` — port held (`E-1`) or `express` unresolvable (`E-2`) | Read the captured stderr before anything else: `EADDRINUSE` means free the port (`R-1`), `Cannot find module 'express'` means run the documented install (`R-2`) |
| `ECONNREFUSED` on the first request | The request was sent before the bind completed | Gate on the readiness line instead of a fixed delay; the line follows the `listening` event, which fires only after the kernel grants the port |
| Status, media type or body mismatch | The reply contract changed — a real regression of `F-001` or `F-002` | Fail the run; this is the regression `C-007` records as unguarded today |
| `EUSAGE` from the install step | `npm ci` was used against a lockfile with no `express` entry (`E-13`) | Use the documented install; do not "fix" the pipeline by regenerating a file the Project Guide leaves as an open decision |

#### 6.6.3.6 Flaky Test Management

No flaky test exists, because no test exists; and the design of the suite should keep that property. Two mechanisms could make this system's tests look intermittent, and both are sources of contention rather than randomness.

**Table 6.6.3-F — Potential flakiness source, why it looks random, and the remedy that removes it.**

| Source | Why it looks intermittent | Remedy |
|---|---|---|
| Port `3000` contention | Whichever job starts first binds it; the loser fails on `EADDRINUSE` and reports a readiness timeout, which reads like a timing flake | Serialise (`--test-concurrency=1`) or isolate jobs in private loopback namespaces; then retry is never needed |
| Fixed-delay readiness waits | A shorter delay than the launch's 76 to 90 ms measured range fails; a longer one hides a genuine start failure | Await the readiness line with a generous ceiling — 5 s is roughly 55× the measured worst case — and assert the line's content, not its arrival alone |
| Latency thresholds in assertions | Handler cost (0.15 ms median) is dwarfed by CI host scheduling noise | Do not assert latency; keep the measured baselines in §6.6.4 as reference values |
| `Date`, `Connection`, `Keep-Alive` header assertions | Values are host- and runtime-generated | Assert status, media type and body only |

The management rule is the inverse of the usual one: **no automatic retry**. A retry here would convert a genuine `EADDRINUSE` or a missing dependency into a delayed pass, hiding the two faults that the branch's verified failure modes are most likely to produce.


### 6.6.4 Quality Metrics

No quality metric is recorded in the repository and none is enforced: there is no coverage target, no success-rate requirement, no performance threshold and no gate. The tables below state each metric's as-built position and, where a number is offered, label it **recommended** and derive it from a measurement in §6.5 or from the requirement count in §2.2 rather than from a requirement that does not exist (`C-010`).

#### 6.6.4.1 Code Coverage Targets

| Metric | As-built | Recommended target | Basis |
|---|---|---|---|
| Line coverage of `server.js` | Not measured — no coverage tool is installed | 100% of the module's four functions | The module has no conditional branch, so the first run that exercises both handlers, the bind and the readiness listener covers every reachable line |
| Branch coverage | Not applicable | Not applicable | `server.js` contains no `if`, loop, `switch`, `try` or ternary |
| Requirement coverage | 0 of 18 requirements asserted by a test | 16 of 16 implemented requirements | §2.2 catalogues 18 requirements; `F-003-RQ-003` and `F-006-RQ-003` are catalogued `Could-Have` and not implemented |
| Observable-outcome coverage | 0 of 6 outcomes asserted | 6 of 6 in Table 6.6.2-F | The six outcomes are the whole of what the process can be observed to do |
| Assertions per reply | None | Status, media type and body — never status alone | A bare `200` cannot distinguish a healthy instance from one answering wrongly (§6.5.1) |

Two cautions belong with a coverage number. The first is that a line-coverage figure for this module is obtainable without a dependency only through raw V8 coverage, because the runner's own reporter does not see `server.js` when it runs as a child and the process hangs when it is required in-process (§6.6.2.1, Table 6.6.2-E). The second is that coverage is a weak proxy here: an edit that changed `server.js:11` from `'Hello, World!\n'` to any other string would keep line coverage at 100% while breaking `F-001-RQ-001`, which is why the outcome assertions in Table 6.6.2-F are the metric that matters.

#### 6.6.4.2 Test Success Rate Requirements

| Requirement | As-built | Recommended | Basis |
|---|---|---|---|
| Pass rate on the serialised suite | No suite, no record | 100% — every test passes on every run | The system is deterministic: a request matches a route or is rejected, and no `5xx` path exists (`E-14`) |
| Permitted skips | Not defined | Two, and only for the open requirements `F-003-RQ-003` and `F-006-RQ-003` | Both are catalogued `Could-Have` and neither is implemented; a test for either would fail by design |
| Retries | Not defined | None (§6.6.3.6) | A retry would mask `E-1` or `E-2`, the two failure modes most likely to occur |
| Expected-failure markers | None | One per open requirement, removed when the reviewer's decision lands | `F-006-RQ-003` turns on the lockfile decision and `F-003-RQ-003` on divergence 2, both open in Project Guide §3 and §4 |

The Project Guide records the delivery's actual test counts as zero: "0 tests pass: the repository has no test suite" against each completed item, with 9 reviews and 8 manual test runs recorded in the Value Report for the change itself.

#### 6.6.4.3 Performance Test Thresholds

No performance requirement exists in the repository (`C-010`), so every figure in the right-hand column is a starting ceiling set well above a measured baseline rather than a promised target.

**Table 6.6.4-A — Measured baseline (§6.5.3.2) and recommended assertion threshold.**

| Measurement | Measured baseline | Recommended threshold | Headroom |
|---|---|---|---|
| Launch to readiness line | 76 ms, 81 ms, 90 ms over three spawns | Readiness within 5 s of spawn | ≈ 55× the worst case |
| `GET /` service time on a reused connection | min 0.11 ms, median 0.15 ms, p95 0.60 ms, max 8.96 ms over 300 requests | No latency assertion in the gate; if a ceiling is required, p95 < 50 ms | ≈ 83× the measured p95 |
| `GET /good-evening` service time | min 0.10 ms, median 0.12 ms, max 1.94 ms over 100 requests | Same treatment as `/` | — |
| Concurrent burst | 100 of 100 requests answered `200` in 15 ms wall time | Smoke check: a burst of 100 concurrent requests all `200` | Pass/fail, not a timing bound |
| Output volume under load | stdout 41 bytes, stderr 0 bytes after 520+ requests | Assert both exactly (`F-005-RQ-003`) | Exact equality is safe: output is constant |
| Resident footprint | 64,828 kB RSS, 7 threads, 22 descriptors at idle | No threshold — informational only | Nothing in the repository bounds it |

Two thresholds are excluded deliberately. Availability and error-rate thresholds are meaningless here: no supervisor restarts the process (§5.4.6), so availability measures an operator's reaction time, and no `5xx` can be produced, so an error-rate gate would sit permanently at zero.

#### 6.6.4.4 Quality Gates

| Gate | Command | Pass condition | Status in the branch |
|---|---|---|---|
| Syntax | `node --check server.js` | Exit `0` | Available; exits `0` (verified) |
| Contract suite | `node --test --test-concurrency=1` | Exit `0`, no unexpected skips | Absent — no test file exists |
| Manifest shape | Read `package.json` | `express` is the only dependency; no `devDependencies` key (`F-006-RQ-001`) | Not automated |
| Lockfile untouched | Compare `package-lock.json` before and after install | Byte-identical (`F-006-RQ-002`) | Verified manually; not automated |
| Dependency audit | `npm audit` | No known vulnerabilities in the resolved tree | Not automated; `npm audit` reported 0 vulnerabilities in the resolved 68-package tree on 2026-12-29 (§6.4.3.2) |
| `npm test` | — | Not usable | Exits `1` by design (`C-004`, `package.json:7`) |

The only gate the repository can run today is the syntax check. The four open decisions in Project Guide §3 include the two that would create the rest — adding an automated check, and settling the install path — so a gate set is a delivery decision rather than an engineering default.

#### 6.6.4.5 Documentation Requirements

No test documentation exists. The requirements below describe the minimum a suite must carry with it, because in this system the reason for an assertion is not recoverable from the code it exercises.

**Table 6.6.4-B — Documentation a suite must carry, and why each item is load-bearing.**

| Document | Content | Why it is required |
|---|---|---|
| Requirement-to-test map | Each `F-00X-RQ-00Y` to its test file and case names | The Project Guide tracks the delivery by requirement, and the suite is the only artefact that would guard it (`C-007`) |
| Divergence assertions | The `HEAD`, `OPTIONS`, case-variant and trailing-slash cases from `C-009` | They pass today by framework default; a reader must know they encode a recorded divergence (Project Guide §4) rather than an intended contract |
| Open-requirement markers | `F-003-RQ-003` and `F-006-RQ-003` as expected failures with their decision owner | Each flips when the reviewer decides; an unexplained failing test would read as a regression |
| Environment prerequisites | Node.js `>= 18`, the `CI=true npm install --no-package-lock` step, port `3000` free or a private loopback | Three of the four failure modes in Table 6.6.3-E come from the environment, not the code |
| Readiness contract | That the 41-byte stdout line is the start signal and that `EADDRINUSE` produces no line | The gate every test depends on is the absence-aware signal of `AD-7` |
| Coverage position | That `npm test` fails by design and that coverage requires raw V8 reporting | Prevents a later reader from "fixing" `package.json:7` or adding a dependency to get a coverage number |


### 6.6.5 Security Testing Requirements

The security posture is the absence of security machinery plus one kernel-enforced control (§6.4.1.1). That shapes what a security test can assert: there is no authentication, session, token, password, role, policy, key or transport encryption to test, so the assertions below are negative and boundary-shaped — that confinement holds, that nothing is reflected, that credentials change nothing, and that the framework's disclosures are exactly the ones already recorded.

**Table 6.6.5-A — Security assertion, expected outcome, and the section that establishes it.**

| Assertion | Expected outcome | Established by |
|---|---|---|
| Loopback confinement | A request to the host's non-loopback address is refused at connect (measured: `curl` exit `7`); while running, the socket is `LISTEN 127.0.0.1:3000` | `server.js:3-4`, `PEP-1`, §6.4.2.4 |
| Bind cannot be widened by environment | A launch with `PORT=4000 HOST=0.0.0.0` still binds `127.0.0.1:3000`; port `4000` refuses | `F-004-RQ-002`, `C-002`, `AD-5` |
| Method rejection | `POST`, `PUT`, `DELETE`, `PATCH`, `TRACE`, `PROPFIND` on either published path return `404` | `F-003-RQ-002`, §6.4.2.1 |
| Path rejection | Unpublished paths, and a traversal-shaped target such as `/../../../../etc/passwd`, return `404`; no file is served | §6.4.3.3 |
| Non-reflection on `200` | A request carrying `Authorization`, `X-Api-Key`, `Cookie`, `Origin` and `X-Forwarded-For`, or a query string, returns the identical reply — same status, media type and 14 or 13 bytes, and no echoed value | `F-001-RQ-002`, §6.4.1.5 |
| Escaping on the `404` | A target containing `<script>` is echoed percent-encoded (`%3Cscript%3E`); the reply carries `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` | §6.4.3.3, `finalhandler` |
| No credential challenge | No reply carries `401`, `403`, `WWW-Authenticate` or `Set-Cookie`, and a presented credential changes nothing | §6.4.1.5, §6.4.1.4 |
| Framing rejection | A malformed request line returns `400` and a 20 KB header block returns `431`, each with `Connection: close` and no `X-Powered-By`; the process stays healthy and both routes still answer `200` | `E-3`, `E-4`, `PEP-2` |
| Forwarded identity ignored | `X-Forwarded-For`, `X-Forwarded-Proto`, `Forwarded` are neither honoured nor echoed (`trust proxy` unset) | §6.4.3.4 |
| CORS posture | An `OPTIONS` preflight carrying `Origin` and `Access-Control-Request-Method` returns `Allow: GET, HEAD` and no `Access-Control-Allow-Origin` | §6.4.3.4 |
| Known disclosures recorded, not failed | `X-Powered-By: Express` on every framework reply; `Allow: GET, HEAD` on `OPTIONS`; neither is asserted as a defect | §6.4.1.1, §6.4.2.4 |
| Supply chain | `npm audit` reports no known vulnerabilities in the resolved tree; the tracked lockfile records no `integrity` hash for any package, and `npm ci` fails (`E-13`) | §6.4.3.2, §6.4.3.5 |

**Table 6.6.5-B — Security test classes that have nothing to test in this system, with the reason.**

| Test class | Status | Reason |
|---|---|---|
| Authentication and credential strength | Not applicable | No credential is read, issued, stored or verified; neither handler touches `req` (§6.4.1) |
| Session and token handling | Not applicable | No cookie, session store, token or challenge exists; nothing is set or parsed (§6.4.1.4, §6.4.1.5) |
| Authorization and privilege escalation | Not applicable | Every caller that reaches a route is served identically; there is no role, owner or protected resource (§6.4.2) |
| Input validation and injection | Not applicable in project code | No body, header, cookie, query value or path segment is parsed; routing compares method and path only (§6.4.1.1) |
| Transport security | Not testable as a control | Cleartext HTTP on loopback; a TLS handshake against the port fails (`wrong version number`), because no listener exists to negotiate it (§6.4.3.1) |
| Cryptography and key management | Not applicable | No key, certificate, hash, signature or secret exists in any tracked file (§6.4.3.2) |
| Audit-trail verification | Not testable inside the system | The process records nothing per request; stdout holds one line after any volume of traffic, so a security test can only observe the client side (§6.4.2.5) |

**Table 6.6.5-C — Practical constraints on running the security assertions.**

| Constraint | Consequence for the test | Handling |
|---|---|---|
| Confinement is a kernel property, not a code path | The off-host refusal cannot be observed from inside a private loopback namespace, where no non-loopback address exists | Run that single assertion on the host, or assert the bind address from the socket table instead; document which one the job uses |
| Framing rejections are unreachable through `fetch` | `400` and `431` require bytes a conforming client will not send | Send them over a raw `net` socket; the substitute is the client, never the server (§6.6.2.1) |
| Request-level evidence exists only at the caller | No assertion can be made about what the server recorded, because it records nothing | Assert reply shape and process health after the probe set; treat the absence of a log as the recorded finding |
| Residual risk is structural | Any host-local process reaches both routes without challenge and leaves no record | Record the assertion set as a stated position of the single control, not as coverage of a defence in depth |

No scanner, dependency-audit step or penetration-test artefact exists in the branch, and `npm test` cannot stand in for one because it exits `1` by design (`C-004`); the assertion set above is the whole of what a repository-level security test can cover.


### 6.6.6 Test Environment and Resource Requirements

One environment is needed, and it is the deployment target itself: a host with a Node.js runtime, a checkout of the branch and, after the documented install, an `node_modules/` directory. There is no staging tier, no container, no fixture service and no configuration — the coordinates are literals (`C-002`) and nothing is read from the environment (§5.4.4).

**Table 6.6.6-A — Environment tiers and what each consists of.**

| Tier | Composition | Status |
|---|---|---|
| Developer host | Node.js `>= 18` (verified `v22.23.5`), npm `11.21.3`, the checkout, and `node_modules/` from `CI=true npm install --no-package-lock` | The only environment that exists |
| CI job | The same runtime, the same install step, an ephemeral workspace, and a private loopback per job (`unshare -rn`) or serialised execution | Recommended — no pipeline exists (§3.6.4) |
| Staging and production | — | Not applicable: no build output, start script, service unit, container or deployment manifest is tracked |

**Table 6.6.6-B — Test environment requirements, each with the branch fact that fixes it.**

| Requirement | Value | Fixed by |
|---|---|---|
| Node.js version | `>= 18`; verified on `v22.23.5`. `package.json` declares no `engines`, so a pipeline must pin it | `express@5.3.0` `engines`; §3.2.4 |
| npm version | `>= 7` for `lockfileVersion` 3; verified `11.21.3` | `package-lock.json:4` |
| Dependencies present | `node_modules/` with 68 packages including `express@5.3.0` | `F-006-RQ-002`; verified install |
| Install path | `CI=true npm install --no-package-lock` — never `npm ci`, never a plain `npm install` | `C-003`, `E-13`; `package-lock.json:1-13` |
| Registry reachability | The public npm registry, unauthenticated, at install time only (assumption `A-004`) | §3.4.1 |
| Network at run time | Loopback only: no inbound off-host connection, no outbound connection, no proxy | `server.js:3`, `AD-2`, `AD-5` |
| Port | `3000` free on `127.0.0.1`; one instance per host or namespace | `C-002`, `C-006`, `E-1` |
| Isolation | `unshare -rn` for a private loopback when more than one job shares a host | Project Guide run instructions |
| Filesystem writes | None — the module imports no `fs` and writes no file | `server.js:1-24`, §3.5 |
| Clock, locale, timezone | Not relevant: replies are ASCII literals; the only time value is the generated `Date` header at one-second resolution | §6.6.2.1 |
| Browsers, devices, emulators | Not applicable — no HTML, script or asset is served | §6.6.2.3 |
| Database, queue, cache, broker, fixture store | Not applicable — none exists in the system | §3.5 |

**Table 6.6.6-C — Resource requirements per test job.**

| Resource | Measured basis | Recommended allocation |
|---|---|---|
| Memory | Server process at idle: 64,828 kB RSS, 7 threads, 22 open descriptors (§6.5.3.1) | ≥ 256 MB available per server process — roughly four times the measured footprint — plus the runner's own Node.js process |
| CPU | Handler cost is three synchronous literal writes; 100 concurrent requests completed in 15 ms wall time | 1 vCPU per serialised job; no concurrency benefit is available within a host |
| Disk | Installed tree: 4.6 MB across 68 packages | A few tens of megabytes per workspace (Node.js runtime plus `node_modules/`) |
| Time: install | 607 ms for a clean install of 68 packages (measured; the Project Guide's single observation was 565 ms) | ≤ 60 s, allowing for registry latency |
| Time: launch | 76 ms to 90 ms from spawn to the readiness line (§6.5.3.2) | Readiness ceiling 5 s per launch |
| Time: suite | 228 ms for the single-file contract suite (verified) | Seconds for a complete serialised run of the cases in Table 6.6.2-I; no test may sleep |
| Instances | One server per host or network namespace | Serialise, or one namespace per job (§6.6.3.3) |
| External services | None | No fixture, stub server, container or credential is required |

The allocation column is arithmetic on measured figures, not a repository requirement: nothing in the branch states a memory, CPU, disk or time budget. What the measurements do establish is that a complete verification of this system costs seconds and a few megabytes once Node.js is present, which is consistent with the Project Guide's own run instructions offering three commands and no setup step.


### 6.6.7 Testing Diagrams

The three diagrams below are the ones this section requires. Because no suite, pipeline or environment definition exists in the branch, each is drawn over the real topology — one host, one process, one loopback socket — and its dashed edges mark the automation that is recommended rather than present. The flow in each was exercised while verifying this section, so the nodes describe observed behaviour.

#### 6.6.7.1 Test Execution Flow

**Diagram 6.6.7-A — Test execution flow: the two preconditions, the readiness gate (`AD-7`), the contract assertions, and the two failure classes that stop a run before any request is made.**

```mermaid
flowchart TB
    Start(["Test job starts on one host"]) --> PreQ{"Is node_modules/ present?"}
    PreQ -->|"no"| Install["CI=true npm install --no-package-lock<br/>68 packages, tracked lockfile unchanged"]
    PreQ -->|"yes"| PortQ{"Is 127.0.0.1:3000 free?"}
    Install --> InstQ{"Did the install exit 0?"}
    InstQ -->|"no"| InstFail["Registry unreachable: the job fails<br/>before any test runs"]
    InstQ -->|"yes"| PortQ
    PortQ -->|"no"| PortFail["E-1 port held: free the port (R-1)<br/>never retry blindly"]
    PortQ -->|"yes"| Launch["Spawn node server.js<br/>capture stdout, stderr and exit code"]

    subgraph ReadinessGate["Readiness gate - AD-7"]
        LineQ{"41-byte readiness line<br/>within 5 s?"}
        NoLine["No readiness line: assertion fails<br/>read captured stderr for E-1 or E-2"]
        Ready["Port granted, listener accepting"]
    end

    Launch --> LineQ
    LineQ -->|"no"| NoLine
    LineQ -->|"yes"| Ready

    subgraph ContractAssertions["Contract assertions - one request each"]
        Home["GET / - expect 200, text/plain, 14 bytes"]
        Eve["GET /good-evening - expect 200, text/plain, 13 bytes"]
        Reject["GET /nope - expect 404 text/html"]
        Method["POST, PUT, DELETE on a published path - expect 404"]
    end

    Ready --> Home
    Home --> Eve
    Eve --> Reject
    Reject --> Method

    Method --> Teardown["Kill child, await exit, port released"]
    Teardown --> OutputQ{"stdout exactly 41 bytes<br/>and stderr empty?"}
    OutputQ -->|"no"| ContractFail["F-005 failure: output grew while serving"]
    OutputQ -->|"yes"| Report["Runner writes TAP, spec or junit result and exits 0"]
    Report --> Done(["Job ends - pass or fail, nothing retained by the service"])
```

- The two preconditions are the ones that actually fail in practice. Both were observed: with `node_modules/` absent the child exits `1` on `Cannot find module 'express'` (`E-2`), and with the port held it exits `1` on `EADDRINUSE` (`E-1`).
- `PortQ` sits before the launch because the branch offers only one instance per host (`C-002`, `C-006`). Serialising the suite, or giving each job a private loopback, is what keeps this branch on the `yes` side.
- The `ReadinessGate` subgraph is the whole of the start signal: `CMP-5` prints the line from `server.once('listening')`, which fires only after the kernel grants the bind (§6.5.3.1). Its absence is the failure marker, which is why `NoLine` reads stderr rather than retrying.
- `ContractAssertions` runs sequentially for the same port reason, and each node asserts status, media type and body rather than the status alone — a bare `200` cannot distinguish a healthy instance from one answering wrongly (§6.5.1).
- `OutputQ` closes `F-005-RQ-003`: output is constant, so exact equality (41 bytes of stdout, 0 of stderr) is a safe assertion after any volume of traffic.
- `Done` records the reporting boundary: the runner's artifact is the only record a run leaves, because the service writes nothing per request (§6.5.2.2).

#### 6.6.7.2 Test Environment Architecture

**Diagram 6.6.7-B — Test environment architecture: the runner and the process under test in one workspace, the single loopback socket between them, and the environment elements that do not exist.**

```mermaid
flowchart TB
    subgraph Job["Test job - one host, one workspace"]
        Runner["Runner process<br/>node --test"]
        Child["Process under test<br/>node server.js - CMP-1 to CMP-5"]
        Tree["node_modules/<br/>68 packages, express 5.3.0"]
        Checkout["Checkout<br/>server.js, package.json, package-lock.json"]
        Logs["Captured streams<br/>stdout 41 bytes, stderr, exit code"]
    end

    subgraph Loopback["Loopback - private namespace or exclusive port ownership"]
        Sock["127.0.0.1:3000<br/>cleartext HTTP/1.1"]
    end

    subgraph Registry["External - install time only"]
        Npm["npm registry<br/>express ^5.0.0 resolved at install"]
    end

    subgraph AbsentEnv["Environment elements that do not exist"]
        NoCi["No pipeline definition<br/>no trigger and no artifact store"]
        NoDb["No database, queue, cache<br/>or fixture service"]
        NoBrowser["No browser, device<br/>or UI harness"]
        NoConfig["No configuration value, secret<br/>or service unit"]
    end

    Checkout -->|"manifest and lockfile"| Tree
    Tree -->|"resolved from"| Npm
    Runner -->|"spawn"| Child
    Runner -->|"HTTP request"| Sock
    Child -->|"binds"| Sock
    Child -->|"requires express"| Tree
    Child -->|"one line on stdout"| Logs
    Logs -->|"readiness, exit status"| Runner
    Runner -.->|"must be serialised or isolated"| NoCi
    Child -.->|"nothing to connect to"| NoDb
    Sock -.->|"no browser client"| NoBrowser
    Child -.->|"reads no environment"| NoConfig
```

- `Job` is the entire environment: the runner, the child, the installed tree, the checkout and the captured streams. There is no second container, service or host, because the system under test is one process on one port (§6.6.6).
- `Sock` is the only channel between the two processes and the only thing they contend for. Two jobs on one host collide here, which is what the `--test-concurrency` measurement showed: the losing file failed with `no readiness line within 5 s` rather than a connection error.
- `Registry` is the one external participant, and it is contacted at install time only — no runtime egress exists (`AD-2`), so a test job never needs a network path beyond the install step.
- The `AbsentEnv` group records what a reader of a conventional test-environment diagram would expect to find and will not: no pipeline, no database or fixture service, no browser, no configuration or secret. Each dashed edge names the reason it is unnecessary.
- `Logs` deserves the emphasis it carries in the diagram: the child's streams are the only in-process evidence a test can read (`F-005-RQ-001`), and the readiness line is the gate every later assertion depends on.

#### 6.6.7.3 Test Data Flow

**Diagram 6.6.7-C — Test data flow: three source constants as both the system's output and the test's expectation, with request data reaching no handler.**

```mermaid
flowchart LR
    subgraph Source["Source of truth - the repository"]
        LitA["server.js:11<br/>Hello, World! and newline - 14 bytes"]
        LitB["server.js:17<br/>Good evening and newline - 13 bytes"]
        LitC["server.js:3-4 and 23<br/>host, port and readiness line - 41 bytes"]
    end

    subgraph Process["Process under test"]
        RouteA["app.get / handler - CMP-3"]
        RouteB["app.get /good-evening handler - CMP-3"]
        Ready["listening listener - CMP-5"]
        Reject["finalhandler 404 - CMP-4"]
    end

    subgraph TestSide["Test side - nothing is seeded, written or cleaned up"]
        Request["Request fixture<br/>path, method, optional headers"]
        Expect["Expected literals<br/>the same three constants"]
        Assert["Assertion on status,<br/>media type and body"]
        Report["Report artifact"]
    end

    LitA -->|"constant body"| RouteA
    LitB -->|"constant body"| RouteB
    LitC -->|"interpolated once"| Ready
    Request -->|"reaches the handler,<br/>no value is read"| RouteA
    Request -->|"no route matches"| Reject
    Reject -->|"echoes method and path,<br/>percent-encoded in HTML"| Assert
    RouteA -->|"200 text/plain, 14 bytes"| Assert
    RouteB -->|"200 text/plain, 13 bytes"| Assert
    Ready -->|"41 bytes on stdout"| Assert
    Expect --> Assert
    Assert --> Report
```

- The diagram is nearly symmetric by design: the expected values on the test side and the emitted values on the process side are the same three constants, because the system computes nothing (`server.js:8-18`). There is no fixture store, no seed step and no teardown state to draw.
- The edge from `Request` to `RouteA` carries no value into the handler — neither handler reads `req` (`F-001-RQ-002`) — so a test may vary headers or a query string only to confirm that the reply does not change.
- `Reject` is the single place where request data reaches a response: `finalhandler` echoes the method and path inside an HTML body, percent-encoded and escaped, with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` set on that reply (§6.4.3.3). An assertion on that body is the only reflection check the system admits.
- `Ready` carries the start signal rather than response data: one 41-byte line per process lifetime, which the test asserts as `F-005-RQ-001` and re-reads after load as `F-005-RQ-003`.
- `Report` is the terminus for every path, and the only durable artefact of a run: the service retains nothing, so a datum not asserted and written by the test is not recorded anywhere (§6.5.2.2).

**Diagram validity.** All three sources use Mermaid.js flowchart syntax, close every `subgraph` with `end`, define each entry node inside its own subgraph and use node identifiers distinct from every subgraph name. Each rendered to SVG with Mermaid CLI `12.2.0` without warnings or syntax-error markers.


### 6.6.8 References

**Repository files cited as evidence.**

- `server.js` — the whole system under test and the source of every expectation in this section: the single import (line 1), the two coordinate literals (lines 3-4), the `<pre>`-free literal handlers at lines 8-12 and 14-18 that read no property of `req`, the retained server handle from `app.listen(port, hostname)` (line 20), and the one-shot `listening` listener whose `console.log` produces the 41-byte readiness line (lines 22-24). It is also the evidence for what cannot be tested: no branch, no `try`, no `process.env`, no signal handler, no `fs`, no export.
- `package.json` — the placeholder `test` script that prints `Error: no test specified` and exits `1` (line 7, `C-004`), the absent `devDependencies`, `engines` and `start` entries, the absent `index.js` named by `main` (line 5, `C-005`), the `author` field (line 9), the MIT licence (line 10) and the single declared dependency `express ^5.0.0` (lines 11-13, `F-006-RQ-001`).
- `package-lock.json` — `lockfileVersion` 3 with only the root package record (lines 3-12), establishing that no test tool can resolve from a locked tree, that no `integrity` hash binds the resolved packages, and that `npm ci` fails (`E-13`).
- `README.md` — title `hao-backprop-test` (line 1) and "test project for backprop integration. Do not touch!" (line 2), the change-control boundary behind `C-001` and the reason this section documents the approach that fits the branch rather than a toolchain to install into it.

**Delivery documents cited.**

- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the "No tests" status and "0 tests pass: the repository has no test suite" records against each completed item; the four open decisions (merge the branch, settle the lockfile, add an automated check for `server.js` and `package.json`, decide start and supervision); the two recorded divergences used in §6.6.2.2; and the run instructions that use `unshare -rn` for a private loopback.
- `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the delivery's own verification counts (9 reviews, 8 test runs, 1 issue found) quoted in §6.6.4.2.
- `blitzy/documentation/Technical Specifications.md` — the reference copy of the earlier specification written against the pre-Express revision; used only for change control, never as evidence of behaviour.

**Version-control evidence.**

- Branch `abk-8313-qa` at `efe3107` — the documented state; seven tracked files, none of them a test, fixture or pipeline definition.
- Commits `296f9d0`, `59dcfa5`, `a36702e` — the three change commits whose verification was manual, and the provenance of the readiness gating that `F-005` tests.
- Commit `edfc6e8` on `main` — the side branch carrying `userService.js`; outside this branch's scope, and the reason a trigger set must name its branches (§6.6.3.2).

**Runtime verification supporting statements in this section.** All executed on Node.js `v22.23.5` and npm `11.21.3`, in isolated copies under a temporary directory; the tracked checkout was not modified.

- Checkout baseline: `npm test` prints `Error: no test specified` and exits `1`; `node --check server.js` exits `0`; `ls node_modules` reports no such directory.
- Zero-dependency suite: a single `test/smoke.test.js` written with `node:test`, `node:assert/strict`, `node:child_process` and `fetch` — spawning `node server.js`, awaiting the readiness line, then asserting `/`, `/good-evening` and `/nope` — passed (`# pass 1`, `# fail 0`) and exited `0` in 228 ms. The media type asserted was exactly `text/plain`; an assertion expecting `text/plain; charset=utf-8` fails.
- Module shape: `Object.keys(require('./server.js'))` returns `[]`; the readiness line measures 41 bytes on stdout with 0 bytes on stderr.
- Coverage attempts: `node --test --experimental-test-coverage` reported only the test file (82.61% line) and no `server.js` row; requiring `server.js` inside the runner left the run alive until an external timeout; adding `after(() => process.exit(0))` exited `0` without a coverage table; `NODE_V8_COVERAGE` on a child stopped with `SIGTERM` wrote no file, while a script that required the module and ended with `process.exit(0)` produced a report containing `server.js` with all four functions at count `1`.
- Parallel execution: two test files under default concurrency gave 1 pass and 1 fail, the failure reading `no readiness line within 5 s`; with `--test-concurrency=1` both passed and the run exited `0`.
- Reporting: `--test-reporter=spec` produced the human-readable tree; `--test-reporter=junit` produced `<testsuites>` with one `<testcase>`; a child spawned with `stdio: 'inherit'` surfaced its readiness line in the report as a `#`-prefixed diagnostic with the run still exiting `0`.
- Install and footprint: `CI=true npm install --no-package-lock` in a clean copy resolved `express@5.3.0` in 607 ms, installing 68 packages occupying 4.6 MB, with the tracked lockfile unchanged.

**Published sections cross-referenced by this section.**

- Section 1.3 (Scope) — "Automated tests, conformance checks, linters, type checking: absent — the sole npm script exits 1 by design".
- Section 2.2 (Functional Requirements) — the 18 requirements and the two `Could-Have` entries that are not implemented (`F-003-RQ-003`, `F-006-RQ-003`), which set the 16-of-16 coverage target.
- Section 2.4 (Implementation Considerations) — assumptions `A-001` to `A-006` (notably `A-004`, install from the public registry), constraints `C-001` to `C-010` (notably `C-002`, `C-004`, `C-006`, `C-007`, `C-009`, `C-010`), and the four open delivery decisions.
- Section 3.2 and Section 3.3 (Frameworks & Libraries, Open Source Dependencies) — the resolved `express@5.3.0`, its `node >= 18` floor, the 68-package tree and the absence of any test dependency.
- Section 3.4 and Section 3.5 (Third-Party Services, Databases & Storage) — the npm registry as the only external endpoint, no runtime egress, and no store to test.
- Section 3.6 (Development & Deployment) — the verified toolchain, the absence of a build step, the absence of CI and containerisation, and the verified run and install commands.
- Section 4.1 (System Workflows) — processes `P-1` to `P-3`, error classes `E-1` to `E-14` and recovery procedures `R-1` to `R-4` referenced by the failure tables.
- Section 5.3 and Section 5.4 (Technical Decisions, Cross-Cutting Concerns) — `AD-2`, `AD-3`, `AD-5`, `AD-7`, the probe-based observability position, the absence of a performance target, and the manual-restart recovery model.
- Section 6.1 and Section 6.4 (Core Services Architecture, Security Architecture) — components `CMP-1` to `CMP-7`, enforcement points `PEP-1` to `PEP-4`, the absence determination and the security assertions of §6.6.5.
- Section 6.5 (Monitoring and Observability) — the measured baselines reused as performance thresholds (launch 76 to 90 ms, median 0.15 ms and p95 0.60 ms on `/`, 100 of 100 concurrent requests in 15 ms, 64,828 kB RSS) and the recording-and-reporting position of §6.6.3.4.

**External sources and diagram validation.** No web source was consulted for this section; every statement rests on the repository files, the delivery documents, Git metadata or a command run on the host. Diagrams 6.6.7-A, 6.6.7-B and 6.6.7-C were each rendered to SVG with Mermaid CLI `12.2.0` and produced `flowchart-v2` output with no warnings and no syntax-error markers.


# 7. User Interface Design

## 7.1 No User Interface Required

**No user interface required.**

The repository defines no user interface in any layer it owns. `/hao-backprop-test` is a single Express application whose entire published surface is two `GET` routes that write plain-text string literals to the response stream (`server.js:8-18`). Nothing in the branch produces a document intended for a viewport, nothing renders or styles one, and no client-side artefact of any kind is tracked. Section 7 therefore carries no screens, no UI schema, no interaction model and no visual specification; the seven topics this section normally documents are recorded below as determinations, each with the evidence that fixes it, rather than left unaddressed.

### 7.1.1 Basis for the Determination

Four properties of the implementation settle it: the media type, the payload, the absence of any rendering layer, and the identity of the consumer.

| Basis | What the repository shows | Evidence |
|---|---|---|
| Both published replies are literals, not documents | Each handler sets `res.statusCode = 200`, calls `res.setHeader('Content-Type', 'text/plain')` and ends the response with a constant string. Neither handler calls `res.render`, `res.sendFile` or `res.json`, and neither reads a property of `req` | `server.js:8-12`, `server.js:14-18` |
| No markup, stylesheet or client script exists | The working tree holds eight files: one `.js`, two `.json` and five `.md`. Zero `.html`, `.htm`, `.css`, `.scss`, `.jsx`, `.tsx`, `.vue`, `.svelte`, `.ejs`, `.hbs`, `.mustache` or `.twig` files | extension census over the tree; §7.1.2 |
| No rendering layer is configured | No `app.set`, no `app.use`, no view-engine registration, no `express.static` mount, no `res.sendFile`. Section 3.2 records the same position for the framework surface: "no template engine, no static-file middleware" | `server.js:1-24`; §3.2.1 |
| The consumer is a harness, not a person | The repository's own statement of purpose is "test project for backprop integration" | `README.md:2` |

### 7.1.2 Evidence of Absence

Each claim above was checked exhaustively rather than sampled, because a single missed asset file would change the determination.

| Check | Method | Result |
|---|---|---|
| Tracked file inventory | `git ls-files` on branch `abk-8313-qa` at `efe3107` | Seven files: `README.md`, `package.json`, `package-lock.json`, `server.js`, and three Markdown documents under `blitzy/documentation/`. None is a view, template, stylesheet, script bundle or image |
| Extension census | `find` over the working tree, excluding `.git` | One `.js`, two `.json`, five `.md`. No web-asset extension occurs |
| Directory census | `find -type d` over the working tree | Only `.`, `./.git`, `./blitzy`, `./blitzy/documentation`. No `views/`, `public/`, `static/`, `assets/`, `dist/` or `src/` |
| History across every ref | Union of every path ever added in the object database, all local and remote branches included | `README.md`, `package.json`, `package-lock.json`, `server.js`, `userService.js`, and the three `blitzy/documentation/` documents. No branch or commit has ever carried a UI artefact |
| Content search of tracked files | `git grep` for `react`, `vue`, `angular`, `svelte`, `bootstrap`, `tailwind`, `html`, `css`, `jsx`, `tsx`, `frontend`, `front-end`, `browser`, `template`, `static`, `views`, `screenshot`, `ui` | No match in any project file. Matches occur only in the generated documentation under `blitzy/documentation/` and the checked-in `tech_spec.md`, where they state the same absence |
| Framework surface actually mounted | Read of `server.js` in full | Two `app.get` registrations and one `app.listen` call. No middleware, no static mount, no view engine |

Two artefacts that might be mistaken for interface fragments were inspected directly. `package.json` declares a single runtime dependency, `express ^5.0.0`, and no `devDependencies`, so no bundler, transpiler, CSS toolchain or component library is present (`package.json:11-13`). `userService.js`, which exists only on branch `main` at commit `edfc6e8`, exports `getUser(id)` returning a plain object — `{ id, name: "QA Test User", status: "active" }` — and is neither required by `server.js` nor routed anywhere; it is a data function, not a view model.

### 7.1.3 What a Browser Receives

The listener is reachable at `http://127.0.0.1:3000/` from a browser on the same host (`server.js:3-4`, `server.js:20`), so the question a UI reader will ask is what a browser actually gets. It was answered by running the branch's own `server.js` against the declared dependency and recording the responses.

| Request | Status | Media type | Body | Bytes |
|---|---|---|---|---|
| `GET /` | `200` | `text/plain` | `Hello, World!` with a trailing newline | 14 |
| `GET /good-evening` | `200` | `text/plain` | `Good evening` with a trailing newline | 13 |
| `HEAD /` | `200` | `text/plain` | none | — |
| `POST /` | `404` | `text/html; charset=utf-8` | Express usage-error page, `Cannot POST /` | 140 |
| `GET /nope` | `404` | `text/html; charset=utf-8` | Express usage-error page, `Cannot GET /nope` | 143 |
| `GET /index.html` with `Accept: text/html,application/xhtml+xml` | `404` | `text/html; charset=utf-8` | Express usage-error page, `Cannot GET /index.html` | 149 |

A browser renders `Hello, World!` as one line of monospaced text. Asking for a document changes nothing: the handler writes the same status, media type and body for every request to `/`, so an `Accept: text/html` header does not alter the reply.

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain
Content-Length: 14

Hello, World!
```

The single HTML document the process can emit is the framework's own `404` page for a path or method that matches no route. It is generated by Express's final handler, not authored here, and it is the only markup ever produced:

```html
<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Error</title></head>
<body><pre>Cannot GET /index.html</pre></body></html>
```

That page is a rejection artefact rather than a screen: it carries no navigation, no layout, no application state and no link back into the service, and it exists only because Express supplies a default `404` body that project code never overrides (§7.4.2).

### 7.1.4 Disposition of the Seven UI Topics

| Topic the section prompt requires | Sub-section | Disposition |
|---|---|---|
| Core UI technologies involved | §7.2 | Not applicable — no rendering technology is present |
| UI use cases | §7.3 | Not applicable — no user-facing capability exists |
| UI / backend interaction boundaries | §7.4 | Not applicable as a UI boundary; the only boundary is the HTTP request/response contract described there |
| UI schemas | §7.5 | Not applicable — no client state, view model or component contract exists |
| Screens required | §7.6 | None |
| User interactions | §7.7 | Not applicable — no control, form or event surface exists |
| Visual design considerations | §7.8 | Not applicable — no styling, layout or branding artefact exists |


## 7.2 Core UI Technologies

**Not applicable.** No UI technology is declared, imported, configured or vendored. The technology stack of this system is one runtime and one framework — Node.js and Express 5 — and both are used only to bind a socket and route two paths; §3.1 and §3.2 document them in full. What follows records the specific UI technology categories that were checked and the evidence that each is absent, so a reader can tell that the gap was tested rather than assumed.

### 7.2.1 Server-Side Rendering and Template Engines

| Element of a server-rendered stack | Present | Evidence |
|---|---|---|
| Template engine dependency (`ejs`, `pug`, `hbs`, `nunjucks`, `mustache`, `handlebars`) | No | `package.json:11-13` declares `express ^5.0.0` as its only dependency; no `devDependencies` key exists |
| View engine registration (`app.set('view engine', …)`, `app.engine(…)`) | No | `server.js:1-24` contains no `app.set` call |
| Views directory | No | No `views/` path exists in the working tree or in any commit on any branch |
| Template files (`.ejs`, `.hbs`, `.pug`, `.mustache`, `.twig`, `.njk`) | No | Extension census over the tree returns only `.js`, `.json` and `.md` |
| Render call (`res.render`) | No | Both handlers end with `res.end(<string literal>)` (`server.js:11`, `server.js:17`) |
| Composition or partials | No | The two bodies are independent constants; neither is built from shared fragments |

### 7.2.2 Client-Side Frameworks, Bundlers and Transpilers

| Element of a client-side stack | Present | Evidence |
|---|---|---|
| Component framework (`react`, `vue`, `angular`, `svelte`, `preact`, `solid`) | No | No match for any of these names in any project file; nothing in `package.json:11-13` |
| JSX/TSX or `.vue`/`.svelte` sources | No | No such file exists in the tree or in history |
| Bundler or dev server (`webpack`, `vite`, `parcel`, `rollup`, `esbuild`) | No | No build configuration file is tracked; §3.6 records the absence of a build step |
| Transpiler or type checker (`babel`, `typescript`, `tsc`) | No | No dependency, no `tsconfig.json`, no linter configuration |
| Build or dev script | No | `package.json` `scripts` contains only `test`, whose body prints `Error: no test specified` and exits 1 (`package.json:7`) |
| Static output directory | No | No `dist/`, `build/` or `public/` path exists |
| Module format | n/a | `server.js` is CommonJS: its only import is `require('express')` (`server.js:1`) and it declares no `"type"` field in the manifest; nothing is bundled or served to a client |

### 7.2.3 Stylesheets, Static Assets and Asset Delivery

| Element of an asset pipeline | Present | Evidence |
|---|---|---|
| CSS or preprocessor sources (`.css`, `.scss`, `.sass`, `.less`, `.styl`) | No | Extension census: none in the tree, none in history |
| Fonts, images, icons, favicons | No | The tree contains no binary or image file; the eight files are JavaScript, JSON and Markdown |
| Static-file middleware | No | No `express.static` mount and no `app.use` call anywhere in `server.js:1-24` |
| File-serving call | No | No `res.sendFile`, `res.download` or `res.render`; the only write calls are `res.setHeader` and `res.end` |
| Asset manifest, hashing or cache headers | No | No `Cache-Control`, `ETag` or `Last-Modified` header appears on any verified reply (§3.2.3) |
| Content Security Policy for markup | Only on rejections | The `404` reply carries `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`, both emitted by the framework's final handler, not by project code |

### 7.2.4 The Complete Technology Surface Serving a Reply

Three Express members and one inherited behaviour are the entirety of the technology that runs on a request. A browser talking to this system therefore reaches Express and Node.js's HTTP transport and nothing else — no rendering engine, no asset handler, no client runtime.

| Member | Location | Role in a request |
|---|---|---|
| `express()` | `server.js:6` | Creates the single application object |
| `app.get('/')` | `server.js:8` | Writes `200`, `text/plain`, and the 14-byte `Hello, World!\n` |
| `app.get('/good-evening')` | `server.js:14` | Writes `200`, `text/plain`, and the 13-byte `Good evening\n` |
| Default final handler | Not registered; emergent | Answers every unmatched path or method with `404` and its own HTML error page (§7.4.2) |
| `app.listen(port, hostname)` | `server.js:20` | Binds `127.0.0.1:3000` and returns the `http.Server` handle |


## 7.3 UI Use Cases

**Not applicable.** No use case exists in which a person reads a screen, enters a value or navigates between views. The actor the repository names is an automated consumer — the "backprop integration" of `README.md:2` — and the interaction it performs is an HTTP request. The use cases below are the complete set the service supports, recorded so the absence of a UI use case is distinguishable from an absence of use cases.

| Use case | Actor | Surface | Observable outcome | Requirement |
|---|---|---|---|---|
| Fetch the greeting | Integration harness or any HTTP client on the host | `GET /` | `200`, `text/plain`, 14-byte body `Hello, World!\n` | `F-001` |
| Fetch the second reply | The same | `GET /good-evening` | `200`, `text/plain`, 13-byte body `Good evening\n` | `F-002` |
| Confirm the process is serving | Operator on the same host, using a browser address bar or a command-line client | Any published path | A single line of plain text, rendered as-is; the same value a `curl` run prints | `F-001`, `F-003` |
| Observe that the process is ready | Operator reading the terminal that launched it | Standard output | One 41-byte line, `Server running at http://127.0.0.1:3000/`, printed once after a successful bind | `F-005` |
| Probe an unpublished address | Any client | Any other path or method | `404` with the framework's error page | `F-003` |

Three use-case classes that a UI section would normally enumerate do not exist here, and each absence is a property of the code rather than an unimplemented feature:

| Use case class | Status | Reason |
|---|---|---|
| Authentication, registration, profile or account screens | Absent | No credential, session, cookie, token or user record is read, issued or stored; the only user-shaped object in the repository is the `getUser` stub on branch `main`, which no route calls |
| Data entry, search, filtering or pagination | Absent | Neither handler reads a query string, header or body; the reply is identical for every request to a published path |
| Administrative or diagnostic console | Absent | No administrative route, dashboard, health endpoint distinct from the two greetings, or metrics page is registered (§6.1, §6.5) |

The terminal line of `server.js:23` is the only output of the process that a person reads directly, and it is written to standard output, not to an HTTP response.


## 7.4 UI / Backend Interaction Boundaries

**Not applicable as a UI boundary.** There is no rendered layer on one side of this system's boundary, so no boundary exists between a UI and a backend. A boundary does exist at the transport level, and it is the only one: the loopback HTTP connection between whoever sends a request and the Express application. This sub-section records that boundary exactly, because it is the sole mechanism by which anything a person or a program observes about this system is produced.

### 7.4.1 The Only Boundary: HTTP Request/Response

```mermaid
flowchart LR
    subgraph Client["Client side - outside the repository"]
        Renderer["Browser or HTTP client<br/>renders or parses the bytes itself"]
        NoAssets["No markup, stylesheet or client script<br/>is ever sent to it"]
    end

    subgraph Boundary["The only boundary - HTTP/1.1 on 127.0.0.1:3000"]
        Request["Request: method, path, headers<br/>no value is read by project code"]
        Response["Reply: status, media type,<br/>content length, literal body"]
    end

    subgraph Service["Service process - server.js"]
        Router["Express router<br/>matches method and path only"]
        HomeHandler["app.get / handler<br/>200 text/plain, 14 bytes"]
        EveHandler["app.get /good-evening handler<br/>200 text/plain, 13 bytes"]
        Final["Default final handler<br/>404 with framework error page"]
    end

    Renderer -->|"issues request"| Request
    Request --> Router
    Router -->|"path matches /"| HomeHandler
    Router -->|"path matches /good-evening"| EveHandler
    Router -->|"no route matches"| Final
    HomeHandler --> Response
    EveHandler --> Response
    Final --> Response
    Response -->|"bytes only, no layout or state"| Renderer
    NoAssets -.->|"nothing else crosses back"| Renderer
```

- `Client` is entirely outside the repository. Whether a browser or a script consumes the reply, the rendering decision is the client's: the service supplies bytes and a media type and stops there.
- `Boundary` carries no value inward. Neither handler reads a property of `req` (`server.js:8-18`), so no header, query parameter, cookie or body crosses into the service — the boundary is a lookup from method and path to one of three constants.
- `Service` is `CMP-1` to `CMP-3` from §6.1: the listener, the router, and the two handlers, plus the framework's final handler that project code never registers.
- `NoAssets` is the dashed edge that makes the finding concrete: on a UI boundary you would expect a document, a stylesheet and a script to cross back. None does.

What the boundary therefore does **not** carry, each item verified by inspecting `server.js:1-24` and the request handling it inherits:

| Boundary element typical of a web UI | Status | Reason |
|---|---|---|
| Content negotiation | Absent | Neither handler reads `Accept`; a request carrying `Accept: text/html,application/xhtml+xml` receives the same `text/plain` reply |
| Request payload | Absent | No body parser is mounted and no handler reads `req.body`, `req.query` or `req.params` |
| Cookie or session exchange | Absent | No `Set-Cookie` appears on any verified reply, and no cookie or session middleware is mounted |
| Serialization format | Absent | No JSON or XML is produced or accepted; both bodies are literal strings ending in `\n` |
| Authentication challenge | Absent | No `401`, `403` or `WWW-Authenticate` reply is reachable; the process issues no challenge and checks no credential (§6.4) |
| Caching or revalidation | Absent | No `ETag`, `Cache-Control` or `Last-Modified` header is emitted, and no conditional-request handling exists |
| Server-initiated channel | Absent | No WebSocket upgrade handler, Server-Sent Events stream or long-poll route is registered; a reply ends the exchange |
| Redirect or navigation semantics | Absent | No `Location` header and no `3xx` reply is reachable |

### 7.4.2 Observed Response Contract

The boundary's whole behaviour is the following table, recorded from the running branch. Anything not listed is either framework- or runtime-generated and not part of the contract.

| Request | Status | Headers set by project code | Headers added by Express or Node.js | Body | Bytes |
|---|---|---|---|---|---|
| `GET /` | `200` | `Content-Type: text/plain` | `X-Powered-By: Express`, `Content-Length: 14`, `Date`, `Connection: keep-alive`, `Keep-Alive: timeout=5` | `Hello, World!\n` | 14 |
| `GET /good-evening` | `200` | `Content-Type: text/plain` | The same set, with `Content-Length: 13` | `Good evening\n` | 13 |
| `HEAD /` or `HEAD /good-evening` | `200` | `Content-Type: text/plain` | `X-Powered-By: Express`, `Date`, `Connection`, `Keep-Alive`; no `Content-Length` and no body | none | — |
| `POST /`, `PUT /`, `DELETE /good-evening` | `404` | none | `X-Powered-By: Express`, `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff`, `Content-Type: text/html; charset=utf-8`, `Content-Length`, `Date`, `Connection`, `Keep-Alive` | `<pre>Cannot POST /</pre>` inside the framework error page | 140 + method length adjustment, measured 140 for `POST /` |
| `GET /nope`, `GET /index.html`, any unpublished path | `404` | none | The same set as the row above | `<pre>Cannot GET /nope</pre>` inside the framework error page | `138 + path length`: 143 for `/nope`, 149 for `/index.html` |

Three consequences follow for anyone interacting with the system through this boundary. First, the media type is asserted exactly as `text/plain` with no charset parameter, because the handlers use `res.setHeader` rather than a content-negotiating helper. Second, `404` is the only status the system can return besides `200`: no `5xx` path is reachable, so a boundary consumer never sees a server-error reply. Third, the `404` body is the only place where anything from the request is echoed — the method and path appear inside the framework's HTML page, percent-encoded by that handler — which makes it the only reflection surface the boundary has.

### 7.4.3 Where a UI Boundary Would Sit If One Were Added

Not present in the branch, and recorded here only to mark the boundary that a future change would have to create. A UI added on top of this service would need a boundary element this system has none of: a document-producing route, a render configuration, and a static or bundled asset path (`server.js` currently registers neither). A UI added as a separate client would sit outside the loopback bind — `127.0.0.1` refuses connections from other hosts (§6.4.2.4) — and would have to consume the two plain-text routes as an API whose entire schema is the 14-byte and 13-byte constants tabulated above. Either route would introduce a boundary this repository does not have, rather than extend one it does.


## 7.5 UI Schemas

**Not applicable.** A UI schema describes the shape of what a client renders: component properties, view-model fields, client-side state, form validation rules, route parameters. None of these exists, because no client-side code and no view model exist. What follows states the absence, then records the one thing a reader might mistake for a schema — the response contract, which is a fixed string rather than a data structure.

| Schema artefact | Status | Evidence |
|---|---|---|
| Component or view-model definition (types, interfaces, prop signatures) | Absent | No `.ts`, `.tsx` or `.jsx` file, no `interface` or `type` declaration, and no type checker or transpiler in `package.json:11-13` |
| Client-side state model or store (Redux, Vuex, Pinia, signals, context) | Absent | No client code of any kind exists; §7.2.2 |
| Data-transfer schema consumed by a client (JSON Schema, OpenAPI, GraphQL schema) | Absent | No specification file is tracked, no JSON is produced or accepted, and no validator dependency is declared |
| Route or URL parameter contract | Absent | Both routes are literal paths with no parameter, wildcard or query handling (`server.js:8`, `server.js:14`); neither handler reads `req.params` or `req.query` |
| Form definition or field-validation rules | Absent | No form, no input, no request body parsing, and no validation logic anywhere in the module |
| Document metadata (page title, meta tags, favicon reference) | Absent | No HTML document is authored by project code; the only HTML the process emits is the framework's `404` page (§7.1.3) |

The nearest thing to a schema this system owns is the reply contract itself, and it is a pair of constants rather than a structure: `GET /` yields exactly `Hello, World!\n` (14 bytes) and `GET /good-evening` yields exactly `Good evening\n` (13 bytes), both under `Content-Type: text/plain` (`server.js:11`, `server.js:17`). There are no fields to name, no optional members, no nesting and no serialization boundary, so a consumer cannot express a partial or malformed read — the whole payload is either present and equal to the constant or the contract has changed.

Two consequences are worth recording for anyone who later builds a client against this service. The service never sends a document, so a client supplies its own structure around a bare line of text: any label, layout or framing is the consumer's, not this repository's. And because no schema is declared in the repository, the only machine-readable description of the contract available to a client is the source file itself (`server.js:8-18`) plus the assertions in §6.6.2.1 Table 6.6.2-F.


## 7.6 Screens Required

**None.** Zero screens are required and zero screens exist. The system has two addresses that answer a request, and neither produces a screen: each returns a single line of plain text with no header, footer, navigation, layout or chrome. There is no screen inventory to enumerate, no screen flow, no entry screen and no navigation graph, because no view is authored anywhere in the repository (§7.1.2).

| Screen a UI section would normally list | Present | What exists instead |
|---|---|---|
| Home or landing screen | No | `GET /` returns the 14-byte line `Hello, World!\n` under `Content-Type: text/plain` (`server.js:8-12`). A browser renders it as one line of monospaced text |
| Secondary or detail screen | No | `GET /good-evening` returns the 13-byte line `Good evening\n` in the same form (`server.js:14-18`) |
| Error screen | No | An unmatched path or method returns the framework's `404` page — `<pre>Cannot GET /nope</pre>` inside Express's error document. It is a rejection artefact generated by the framework, not a screen authored here (§7.1.3) |
| Settings, login, dashboard or console screen | No | No such route is registered; the application has exactly two route registrations (`server.js:8`, `server.js:14`) |
| Loading, empty or partial state | No | No client-side code exists to hold a loading or empty state; a reply is complete when it arrives |

The repository's complete rendered-output inventory is therefore two constants and one framework error page. For contrast, the surface a person can read is one terminal line printed at startup — `Server running at http://127.0.0.1:3000/` (`server.js:23`) — which goes to standard output and is not a screen in any UI sense either.

```text
Server running at http://127.0.0.1:3000/     ← stdout, printed once after a successful bind
GET /            → Hello, World!             ← 14 bytes, text/plain
GET /good-evening → Good evening             ← 13 bytes, text/plain
```


## 7.7 User Interactions

**Not applicable.** No interactive element exists: no button, link, form field, menu, control, gesture target or keyboard handler, because no DOM, document or client script is ever delivered (§7.2.2). The interactions the system does admit are protocol-level, and they are all one shape — a request followed by a reply, with nothing retained between them.

| Interaction a UI section would normally document | Status | Reason |
|---|---|---|
| Click, tap or hover | Absent | No element is rendered by the service; the client displays one line of text |
| Text entry, selection or file upload | Absent | No body parser is mounted and neither handler reads `req` (`server.js:8-18`) |
| Form submission or validation feedback | Absent | No form, no field, no validation rule and no error rendering exist |
| Navigation between views | Absent | No link, redirect or `3xx` reply is produced; there is no second address reachable from the first |
| Confirmation or toast feedback | Absent | The reply is the entire output of an interaction; there is no asynchronous feedback channel |
| Live update or streamed content | Absent | No WebSocket upgrade handler, SSE stream or long-poll route is registered |

The interactions that do occur, and their observed outcomes, are the following. Method-level behaviour beyond the rows marked verified is recorded in §6.6.2.2 Table 6.6.2-I.

| Interaction | Observed outcome | Effect on the system |
|---|---|---|
| Request a published path with `GET` | `200`, `text/plain`, the constant body for that path | None — no state is written, no log line is added, no counter changes |
| Request a published path with `HEAD` | `200`, `text/plain`, no body and no `Content-Length` (verified) | None |
| Request a published path with a non-`GET` verb | `404` from the framework's final handler (verified for `POST /`) | None |
| Request an unpublished path | `404` with the framework's error page echoing the path | None |
| Send a query string or request headers with a published path | Identical reply to the bare request (`F-001-RQ-002`) | None — no header or query value is read |
| Reuse the connection for a second request | Served on the same socket; `Connection: keep-alive` with `Keep-Alive: timeout=5` | The socket is held for five idle seconds, then closed; nothing else persists |

Two properties of this interaction model matter to anyone reasoning about a UI: an interaction leaves no trace, and an interaction cannot change what a subsequent interaction sees. The process writes one line to standard output for its whole lifetime (`server.js:23`) and records nothing per request, so the only evidence an interaction happened is on the caller's side (§6.5). That also means there is no server-side state for a UI to read back — no cart, no session, no preference — and no way for one user's interaction to be visible to another.


## 7.8 Visual Design Considerations

**Not applicable.** The repository authors no visual design: no palette, typography scale, spacing system, layout grid, iconography, logo, favicon, illustration, motion or responsive breakpoint exists in it (§7.1.2). Everything a person sees when a browser is pointed at `http://127.0.0.1:3000/` is the client's own default presentation of one line of plain text.

| Design dimension | Status | What actually determines the appearance |
|---|---|---|
| Colour | Not specified | The client's default foreground and background; the service sends no stylesheet and no colour value |
| Typography | Not specified | The client's default font for `text/plain`. The replies are pure ASCII, and `Content-Type: text/plain` carries no charset parameter, so no decoding or font substitution choice arises |
| Layout, spacing, grid | Not specified | No document structure exists; the body is one line with one trailing `0x0A` |
| Branding — logo, wordmark, favicon | Not specified | The only project identity is the string `hao-backprop-test` in `README.md:1`, which is never served |
| Iconography and imagery | Not specified | No image, icon or font file exists in the tree |
| Motion, animation, transitions | Not specified | No client code and no stylesheet exist to animate anything |
| Responsive breakpoints | Not specified | No viewport-dependent rule exists; a single line of text wraps only if the viewport is narrower than the string |
| Theming or dark mode | Not specified | No theme declaration, no `prefers-color-scheme` handling |
| Accessibility surface | Not authored | No ARIA attribute, landmark, label, focus order or contrast decision is made by this repository; the `404` page Express generates carries `<html lang="en">` and a `<title>`, and nothing more |

Two design-relevant properties of the `404` reply are worth recording because they are the only place where any presentation decision appears at all. The framework's error page is a bare document — one `<pre>` element inside a default `<body>` — and it sets `Content-Security-Policy: default-src 'none'`, which forbids any external resource load for that page; a reader of the repository who wanted to restyle it would have to replace the default handler, since the policy is emitted by the framework rather than declared here. The second is a genuine typographic decision made in project code: each reply ends with a single newline (`server.js:11`, `server.js:17`), which is the sole formatting choice the branch contains and is what makes the bodies 14 and 13 bytes rather than 13 and 12.

For a consumer that displays these replies inside its own interface, every visual consideration belongs to that consumer: this service supplies a media type and a constant string and offers no styling hooks, classes, markup or theming inputs to influence how that string is presented.


## 7.9 References

**Repository files cited as evidence.**

- `server.js` — the entire runtime surface of the system, and the basis for every "not applicable" determination in this section: `require('express')` as the file's only import (`:1`), the coordinate literals `127.0.0.1` and `3000` (`:3-4`), the application factory (`:6`), the `GET /` handler writing `200`, `text/plain` and the 14-byte `Hello, World!\n` (`:8-12`), the `GET /good-evening` handler writing the 13-byte `Good evening\n` (`:14-18`), the bind (`:20`) and the one-shot readiness line on standard output (`:22-24`). It is also the evidence for what is absent: no `app.set`, no `app.use`, no view-engine registration, no `express.static`, no `res.render`, no `res.sendFile`, and no reading of `req`.
- `package.json` — the single declared dependency `express ^5.0.0` and the absent `devDependencies`, `peerDependencies` and `optionalDependencies` keys (`:11-13`); the `scripts` block containing only the placeholder `test` command (`:7`); the unresolvable `main` of `index.js` (`:5`). Together these establish that no template engine, bundler, transpiler, component library or asset toolchain is present.
- `package-lock.json` — `lockfileVersion` 3 with only the root package record (`:1-13`), confirming that no UI or build dependency resolves from the locked tree and that the lockfile is out of step with the manifest.
- `README.md` — the repository title `hao-backprop-test` (`:1`) and the statement of purpose and change-control line "test project for backprop integration. Do not touch!" (`:2`), which is the basis for treating the absence of a UI as the intended state rather than an omission.
- `userService.js` (present only on branch `main` at `edfc6e8`) — a single exported `getUser(id)` returning `{ id, name: "QA Test User", status: "active" }`; inspected and excluded as a UI artefact, since it is not imported by `server.js`, is routed nowhere, and returns data rather than markup.
- `tech_spec.md` — the checked-in specification written against the pre-Express revision. Its Section 7 describes a 15-line `server.js` with one catch-all handler and is superseded by this section, which documents the 24-line Express branch; it is cited for change control only, never as evidence of current behaviour.

**Folders inspected.**

- `blitzy/documentation/` — the three generated delivery documents; the only folder branch in the repository apart from `.git`, and itself containing no asset subfolder.
- Repository root (`""`) — four files and one folder, the complete extent of the working tree apart from `.git`.

**Delivery documents cited.**

- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the delivery status for the Express change, including the two recorded divergences and the four open decisions, which fix the scope of what this section may claim as delivered.
- `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — the capability accounting for the same change.
- `blitzy/documentation/Technical Specifications.md` — the reference specification written against the pre-Express baseline, used only for change control.

**Version-control evidence.**

- Branch `abk-8313-qa` at `efe3107` — the documented state; seven tracked files, none of them a view, template, stylesheet, image or client script.
- Union of every path ever added across all local and remote refs — `README.md`, `package.json`, `package-lock.json`, `server.js`, `userService.js` and three `blitzy/documentation/` documents. No branch or commit has ever carried a UI artefact.
- Commits `296f9d0`, `59dcfa5`, `a36702e` — provenance of the single declared dependency, the second route and the readiness gating that this section's response contract describes; commit `edfc6e8` on `main` — provenance of `userService.js`.

**Runtime verification supporting statements in this section.** All executed on Node.js `v22.23.5` with npm `11.21.3`, in an isolated copy of `server.js` under a temporary directory with `express@5.3.0` installed; the tracked checkout was not modified and no file in the repository was written.

- Startup: the process printed exactly one line, `Server running at http://127.0.0.1:3000/`.
- `GET /` → `200`, `X-Powered-By: Express`, `Content-Type: text/plain`, `Content-Length: 14`, `Date`, `Connection: keep-alive`, `Keep-Alive: timeout=5`; body `Hello, World!\n`. No `Set-Cookie`, `Cache-Control` or `ETag` header appeared.
- `GET /good-evening` → the same header set with `Content-Length: 13`; body `Good evening\n`.
- `HEAD /` → `200`, `Content-Type: text/plain`, no body and no `Content-Length` header.
- `POST /` → `404`, `Content-Type: text/html; charset=utf-8`, `Content-Length: 140`, with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`, body carrying `<pre>Cannot POST /</pre>` inside Express's error document.
- `GET /nope` → `404`, `Content-Length: 143`, body carrying `<pre>Cannot GET /nope</pre>`.
- `GET /index.html` with `Accept: text/html,application/xhtml+xml` → `404`, `Content-Length: 149`, body carrying `<pre>Cannot GET /index.html</pre>`. This is the only HTML the process emits, and it is framework-generated.
- The measured `404` body lengths follow `138 + path length + (method length − 3)`: 140 for `POST /`, 143 for `GET /nope`, 149 for `GET /index.html`. The values are measured from the wire, not derived from a reconstruction of the framework template.
- File census: `find` over the working tree gives eight files — one `.js`, two `.json`, five `.md` — and four directories, `.`, `./.git`, `./blitzy`, `./blitzy/documentation`. `git grep` across tracked files for `react`, `vue`, `angular`, `svelte`, `bootstrap`, `tailwind`, `html`, `css`, `jsx`, `tsx`, `frontend`, `front-end`, `browser`, `template`, `static`, `views`, `screenshot` and `ui` matched no project file.

**Diagram validity.** The one Mermaid diagram in this section (Diagram 7.4.1-A, `flowchart LR`) closes every `subgraph` with `end`, defines each node inside its own subgraph, and uses node identifiers distinct from every subgraph name. It was rendered to SVG with Mermaid CLI `12.2.0` and produced `flowchart-v2` output with no syntax-error markers.

**Web sources.** None were consulted; every statement rests on the repository files, the git metadata or a command run against the branch's own code.

**Published sections cross-referenced by this section.**

- Section 1.1 (Executive Summary) and Section 1.3 (Scope) — the project's purpose as a verification fixture, and the out-of-scope record that no browser-facing capability exists.
- Section 3.1 and Section 3.2 (Programming Languages, Frameworks & Libraries) — the Express surface actually mounted, the explicit "no template engine, no static-file middleware" position, and the verified header set reused in §7.4.2.
- Section 3.6 (Development & Deployment) — the absence of a build step, bundler or asset pipeline.
- Section 6.1 (Core Services Architecture) — components `CMP-1` to `CMP-3` referenced in Diagram 7.4.1-A.
- Section 6.4 (Security Architecture) — loopback confinement, the absence of authentication or session handling, and the recorded disclosures that §7.4.1 and §7.8 rely on.
- Section 6.5 (Monitoring and Observability) — the absence of per-request recording, which is why an interaction leaves no trace (§7.7).
- Section 6.6 (Testing Strategy) — the parallel "not applicable" determinations for UI automation and cross-browser testing, the method-level behaviour table (§6.6.2.2 Table 6.6.2-I), and the observable-outcome table reused in §7.5.


# 8. Infrastructure

## 8.1 Deployment Environment

**Detailed Infrastructure Architecture is not applicable for this system.**

The deployed estate is one Node.js process, started in the foreground on one host, holding one loopback socket and answering two paths with constant replies (`server.js:1-24`). The repository tracks four code and configuration files plus three delivery documents — `git ls-files` returns seven paths — and a filesystem sweep for any Dockerfile, Compose file, YAML or TOML manifest, Terraform module, Helm chart, `Procfile`, `.conf` file or CI definition returns nothing, with no `.github` directory and no `.gitignore` in the tree. There is accordingly no account to provision, no cluster to size, no environment to parameterise, and no pipeline to run; every "environment" this section could describe would have to be invented rather than documented.

What the system does require is a minimal build and distribution path of four steps, each verified on this host: a Node.js runtime at version 18 or newer (the floor `express@5.3.0` declares in its own `engines`), `CI=true npm install --no-package-lock` to resolve the single declared dependency, `node --check server.js` as the only available gate, and `node server.js` in the foreground for a consumer that shares the host or its network namespace. The rest of Section 8 states, area by area, what occupies the place of each mechanism a deployment infrastructure would normally supply.

| Required area | As-built position | Sub-section |
|---|---|---|
| Deployment environment | One host, one process, no provisioned environment; loopback-only exposure | §8.1 |
| Cloud services | None used: no provider, no SDK, no credential, no runtime egress | §8.2 |
| Containerization | None: no image, no Dockerfile, and three code constraints a container would hit first | §8.3 |
| Orchestration | None: one instance per host is a hard ceiling and no probe reflects process state | §8.4 |
| CI/CD | None: no pipeline definition; the install, gate and release steps that would be automated are recorded | §8.5 |
| Infrastructure monitoring | None: host-level observation of the process and probe results are the whole of it | §8.6 |
| Cost | Zero incremental infrastructure cost; external list prices recorded only for a hypothetical hosted deployment | §8.1.1, §8.2 |

### 8.1.1 Target Environment Assessment

#### 8.1.1.1 Environment Type

| Dimension | As built | Evidence |
|---|---|---|
| Environment type | Single host — the physical or virtual machine that launches the process; on-premises or developer-machine in character, with no cloud subscription, container platform, orchestrator or service mesh | No provisioning, CI or container artefact in the tree; `git ls-files` |
| Process count per host | Exactly one; a second launch exits `1` | `server.js:4, 20`; verified `EADDRINUSE` |
| Caller placement | The same host, or a process sharing its network namespace | Bind is the literal `127.0.0.1` (`server.js:3`); a connection to the host's own address was refused (`curl` exit `7`) |
| Repeatable isolation used in practice | A private loopback interface per run, so the literal port cannot collide with other processes | `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` §5 (`unshare -rn`) |
| Privilege and identity | No root requirement, no service account, no credential, no token, no `.npmrc` | `package.json:1-13`; no such file tracked |
| Runtime prerequisite | Node.js 18 or newer, resolved from `express@5.3.0`'s own `engines`; npm client for the install | Verified `node v22.23.5`, `npm 11.21.3`; Project Guide §5 names Node.js `v22.24.0` |
| Registry access | Outbound HTTPS to the public npm registry at install time only; nothing at runtime | `package.json:11-13`; `server.js:1` is the only import |

The environment the repository actually describes is therefore a **fixture host**: an existing machine on which an engineer or an integration harness installs 68 packages and starts a foreground process. `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` §5 states the position exactly — "Install Node.js v22.24.0 with npm 11.21.3. Nothing else is needed: no database, service, container or registry credential" — and the open delivery decision on how the server is started, supervised and reached records that no environment has been chosen for it yet.

#### 8.1.1.2 Geographic Distribution

None exists at any layer. The system has no region, availability zone, edge location, DNS name or replica: it binds a loopback literal (`server.js:3`), which is not routable, and no proxy, port forward or tunnel definition is tracked. The single distribution channel is version control — the `origin` remote `https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git` — and it carries source only.

| Distribution concern | Position | Consequence |
|---|---|---|
| Multi-region or multi-zone deployment | Absent | One host, one interface, one process |
| Remote caller reachability | Absent by construction | A remote consumer needs a proxy, a port forward or a code change at `server.js:3` |
| Latency between caller and service | Local only | Measured on loopback: median 0.15 ms, p95 0.60 ms on `/` (300 requests) |
| Data residency | Not applicable | No data store, no file written, no egress (§3.5) |
| Source distribution | One Git remote, branch-based | Clone plus one install reproduces the runtime |

#### 8.1.1.3 Resource Requirements and Sizing Guidelines

All figures below were measured on one host against an isolated copy of the tracked files, so the checkout itself was left untouched.

| Resource | Measured as built | Sizing guidance | Basis |
|---|---|---|---|
| Compute | 1 process, 1 event loop, 0 child processes or workers, 7 threads; 82 ms from spawn to the readiness line; 100 ms from spawn to the first `200` | 1 shared vCPU is ample | Dispatch is two layer comparisons and each reply is three synchronous writes (`server.js:9-11, 15-17`) |
| Memory | `VmRSS` 63,592 kB at idle, 79,488 kB after 700 sequential requests; `VmSize` 1,019,028 kB virtual | 256 MB minimum, 512 MB recommended | Resident set is the only real demand; the virtual figure is address-space reservation, not consumption |
| Storage | 2,540 bytes of run-tree source; `node_modules/` 4.6 MB across 68 packages; no data file, log file or temporary file | 10 MB minimum, 50 MB recommended | Nothing is persisted; disk holds the checkout and the installed dependency tree only |
| Network | One listening socket, backlog 511, loopback only; no outbound socket at runtime | No bandwidth or ingress allowance | Kernel accept queue is the only buffer (verified `Recv-Q 0`, `Send-Q 511`); non-loopback connection refused |
| File descriptors | 22 open at idle, unchanged after 700 requests | Default host limit suffices | Verified `/proc/<pid>/fd` count |

Two properties of those numbers matter for sizing. The resident set is constant per process but not constant under load — it rose about 16 MB across 700 requests, which is one-time heap growth rather than per-request retention, since the descriptor count, thread count and the 41-byte stdout volume all stayed fixed. And the process holds no resource limit of its own: there is no concurrency cap, memory budget or quota in the code, because there is no configuration surface at all, so the host's own limits are the only ceiling.

#### 8.1.1.4 Compliance and Regulatory Requirements

The repository records no compliance requirement, control framework, certification, retention rule, data classification or audit obligation, and no legal notice beyond the MIT licence in `package.json:10`. What the branch does fix is the set of facts any assessment would start from, and each of them narrows the compliance surface rather than widening it:

| Assessment input | As-built fact | Evidence |
|---|---|---|
| Personal or regulated data | None — both replies are string literals; `req` is never read | `server.js:11, 17` |
| Data retention and deletion | Not applicable — nothing is written, stored or transmitted onward | §3.5; no store, no file, no egress |
| Third-party sub-processors | None at runtime; the public npm registry is contacted at install time only | `server.js:1`; `package.json:11-13` |
| Exposure and transport | Loopback-only, plain HTTP, no TLS, no authentication; the bind is the sole network control | `server.js:3, 20`; verified refused off-host |
| Information disclosure | `X-Powered-By: Express` on every reply; the framework `404` reflects the requested path inside an escaped `<pre>` block | Verified response headers and bodies; §2.4.3 |
| Licence | MIT, author `hxu` | `package.json:9-10` |

Any compliance posture therefore rests on the loopback bind alone. If the service ever needed to carry regulated data or accept off-host traffic, the bind would have to be widened by a commit that changes `server.js:3` (constraint `C-002`, change control `C-001`), and the absent TLS, authentication and access-record controls would become requirements rather than optional hardening.

### 8.1.2 Environment Management

#### 8.1.2.1 Infrastructure as Code Approach

None. No provisioning, configuration-management, image-build or orchestration definition is tracked in any language or format. The deployment exists as a short sequence of shell commands in the delivery document rather than as a description of a target state.

| IaC layer | Present | What stands in its place |
|---|---|---|
| Host provisioning | No | A machine that already exists; nothing in the branch creates one |
| Runtime installation | No | Node.js and npm installed by hand; the Project Guide §5 names the versions |
| Dependency installation | Partial — a declaration, not a lock | `package.json:11-13` declares `express ^5.0.0`; `package-lock.json:1-13` records no `express` entry, so the install command is the operative definition |
| Process definition | No | `node server.js` typed by an operator or a harness; no unit file, supervisor config or entrypoint |
| Environment configuration | No | Two `const` literals in the module (`server.js:3-4`) |
| Validation | Partial | `node --check server.js` and a manual probe of each path; no automated check exists |

The only reproducible element of a deployment is the Git tree. Everything else is resolved at install time — the dependency version through the caret range, the runtime version through whatever the host happens to have — which is why the delivery's second open decision records "either regenerate `package-lock.json` so it records `express`, or record `CI=true npm install --no-package-lock` in your pipeline" as the choice that would make builds repeatable.

#### 8.1.2.2 Configuration Management Strategy

There is no configuration surface to manage. Host and port are module-scope literals passed to `app.listen` and interpolated into the readiness message (`server.js:3-4, 20, 23`); no environment variable, argument, configuration file or secret store is read anywhere in the project.

| Value | Mechanism as built | Change path |
|---|---|---|
| Bind address `127.0.0.1` | `const hostname` (`server.js:3`) | Commit only; verified unaffected by `HOST=0.0.0.0` |
| Bind port `3000` | `const port` (`server.js:4`) | Commit only; verified unaffected by `PORT=4000` |
| Readiness text | Template literal over the same two constants (`server.js:23`) | Commit; it is the contract a harness times against |
| Express environment and debug namespaces | Framework reads `NODE_ENV` and `DEBUG` from the launching process | Launch-time only; `NODE_ENV=production` changed Express's own `env` and `view cache` settings and left both replies byte-identical |
| Dependency version | Caret range resolved at install time | Regenerate the lockfile or pin the range |

Two consequences follow. Configuration drift cannot occur, because there is no configuration that could drift between hosts — every instance built from the same commit binds the same coordinates. Configuration change is equally impossible without a code change, so an operator cannot relocate the listener, disable `X-Powered-By`, change the port for a second instance or point the service at a proxy. Secret management is likewise absent rather than weak: no credential, token or key is read, stored or transmitted, and no `.env` or `.npmrc` file is tracked.

#### 8.1.2.3 Environment Promotion Strategy

No dev, staging or production environment exists, and no promotion mechanism has been configured. What the repository carries is a **branch topology plus one pull-request merge**, which is the whole of its promotion path.

| Stage | Artefact | Gate in force | Evidence |
|---|---|---|---|
| Predecessor | Branch `origin/Fllow-branch` at `9a12e26` — 14-line `node:http` server | None | `git log`; §1.2.1.2 |
| Change | Branch `blitzy-ad00fac4-b765-43f0-afa7-58f8f5e9d478` above `9a12e26` — three commits | None automated | Project Guide §3 |
| Integration | Branch `abk-8313-qa` at `efe3107`, the merge of pull request #1; 8 commits in total | Human review of the three commits, 0.5 h, listed as blocking release | `git log`; Project Guide §3 row 1 |
| Divergent line | Branch `main` at `edfc6e8` — pre-Express `server.js` plus `userService.js`, unusual in that it lacks the Express change | None | `git branch -vv`; §6.1.2.1 |
| Release marker | None — zero tags, no release record, no changelog | — | `git tag` returns nothing |

Promotion between environments is therefore a copy of the tree to another host followed by the same install and launch, and the only thing that can differ between two such hosts is the Node.js version and whichever `express` 5.x the registry served at install time. The repository's own run instructions imply two launch contexts that function as environments in practice: a foreground run on a shared host, where the literal port may already be in use, and a private-loopback run under `unshare -rn`, which is what the delivery uses for repeatable verification. Neither has configuration, and neither is a deployed environment.

#### 8.1.2.4 Backup and Disaster Recovery Plan

Nothing is persisted, so there is no dataset to protect; the recoverable artefact is the source tree, and recovery is a clone, one install and one launch.

| DR concern | Position | Evidence |
|---|---|---|
| Backup scope | Source only — four tracked files plus the delivery documents | `git ls-files`; no file is written at runtime |
| Recovery point objective | Not applicable — no store, no session, no cache; a restart loses only in-flight replies | §3.5; `E-11` |
| Recovery time objective | Not recorded in the repository; in practice the operator's reaction time plus a 100 ms relaunch, or plus an install when `node_modules/` is missing | Verified relaunch to first `200`; 737 ms install |
| Backup of `node_modules/` | Unnecessary and untracked — regenerated by the documented install | `package.json:11-13` |
| Configuration restore | Not applicable — no configuration artefact exists | `server.js:3-4` |
| Off-site copy | The Git remote `origin` is the only copy | `git remote -v` |
| Recovery verification | Assert the readiness line, then both replies: `200`, `text/plain`, 14 bytes on `/`, 13 bytes on `/good-evening` | Verified |

The recovery procedure itself is the five-step sequence recorded in §6.1.4.2: confirm port `3000` is free (`R-1`), confirm `node_modules/` is present or run `CI=true npm install --no-package-lock` (`R-2`, never `npm ci`), launch `node server.js`, wait for the 41-byte readiness line, and assert both replies. Recovery restores behaviour but not an exact dependency version, because the tracked lockfile pins nothing.

#### 8.1.2.5 Maintenance Procedures and Scalability Requirements

No maintenance schedule, window, owner record or runbook is tracked; the nearest governance statement is `README.md:2` — "test project for backprop integration. Do not touch!" — which makes every change an owner decision (constraint `C-001`). The procedures below are the complete set the system supports.

| Procedure | Trigger | Steps and limits |
|---|---|---|
| Restart | Stopped, crashed or terminated process | Relaunch `node server.js` and await the readiness line; in-flight replies are cut because there is no signal handler and no drain (`E-11`; verified exit `143` on `SIGTERM`) |
| Dependency refresh | New patch or minor 5.x, or a fresh host | Re-run the documented install; the caret range resolves the newest 5.x, and the one install measured reported "found 0 vulnerabilities" — an observation, not a control |
| Runtime upgrade | Node.js release or end-of-life | No `engines` field exists, so nothing fails fast on an unsupported version; the only floor is Express's `>= 18` (§3.6.1) |
| Change | Any behaviour change | Commit, review, merge; the repository has no tag, release or environment gate |
| Maintenance window | Any change at all | A stop-start on the one host, because a second instance cannot bind port `3000`; downtime is the relaunch interval, 100 ms to the first `200` |
| Log management | Never | 41 bytes per process lifetime; no rotation or retention issue arises |

Scalability requirements are unrecorded (constraint `C-010`), and the architecture imposes a hard ceiling rather than a target: one instance per host, one host able to reach it, vertical capacity only. What the system actually sustains was measured — 100 concurrent requests all answered `200` in 15 ms wall time, against a 511-entry accept queue — but adding capacity is a code change at `server.js:3-4` plus the supervisor, proxy and probe that would have to accompany it (§6.1.3.5), not a configuration or sizing decision.


## 8.2 Cloud Services

**Cloud Services are not applicable for this system.**

The system uses no cloud provider and no cloud service. No SDK, client library, credential, role or endpoint for any provider appears in the branch: `server.js:1` requires `express` and nothing else, `package.json:11-13` declares one dependency, and a text sweep of all four tracked code and configuration files for `aws`, `azure`, `gcp`, `google`, `region`, `zone`, `vpc`, `subnet`, `bucket`, `queue` and `secret` returns no match. The only network endpoint the system touches is the public npm registry, and it is contacted at install time only — a package registry, not a runtime cloud dependency.

The reason is architectural rather than budgetary. The process binds the loopback literal `127.0.0.1` (`server.js:3`), reads no configuration from its environment, holds no state and opens no outbound connection, so there is nothing a cloud service could be attached to: no address to load-balance, no state to store, no queue to drain and no endpoint a variable could supply. Procuring a cloud account would add resources without changing a single reply.

| Requested item | As-built position | Evidence |
|---|---|---|
| Provider selection and justification | No provider is used or named; the case for one is not made anywhere in the repository | No cloud reference in any tracked file |
| Core services with versions | None; the runtime inventory is Node.js, npm, Express and Git, listed below | `package.json:1-13`; `git remote -v` |
| High-availability design | None: one process per host, one host reachable, no replica, failover or standby | §6.1.4.4; verified `EADDRINUSE` on a second instance |
| Cost optimisation | No cloud spend to optimise; the recorded cost is engineering effort, not infrastructure | §8.2.2 below |
| Security and compliance | No cloud IAM, key management, network policy or audit log exists; the loopback bind is the only network control | `server.js:3`; §8.1.1.4 |

### 8.2.1 Runtime Inventory in Place of Cloud Services

The nearest equivalent to a "core services" inventory is the toolchain the deployment actually depends on. Every entry is install-time or start-time only; none is a managed service.

| Component | Version | Role | Source of the requirement |
|---|---|---|---|
| Node.js | 18 or newer; verified `v22.23.5` | Executes `server.js`; supplies the HTTP runtime | `express@5.3.0` `engines`; Project Guide §5 names `v22.24.0` |
| npm | `11.21.3` verified | Resolves the single dependency and provides the implicit `start` default | `package.json:11-13` |
| Express | `5.3.0` resolved from `^5.0.0`, with 68 packages installed in total | Routing and the default `404` handler | `package.json:11-13`; tracked lockfile records no entry |
| Public npm registry | Not versioned | The one external endpoint; install time only | `git remote -v` shows no private registry or `.npmrc` |
| Git remote `origin` | Not versioned | Source distribution | `https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git` |

### 8.2.2 Cost Position and Illustrative Hosted Estimates

No cost figure for infrastructure appears anywhere in the repository. The one recorded figure is engineering effort: the Value Report accounts 14 engineer-hours at $100 an hour as $1,400 of cost avoided, which is a delivery cost, not a running cost.

| Cost line | As-built position | Basis |
|---|---|---|
| Cloud compute, storage, network | $0 — no cloud resource is consumed | No cloud service is used |
| Container registry and orchestration | $0 — neither exists | §8.3, §8.4 |
| Monitoring and observability | $0 — no agent, exporter or backend | §6.5.1 |
| Host and runtime | Borne by the existing machine that runs the process; the incremental demand is one process with a 63.6 to 79.5 MB resident set and 4.6 MB of disk | Measured footprint |
| Engineering | 14 hours / $1,400 recorded for the delivered change | Value Report §1, §5 |

The table below prices a hypothetical hosted deployment, because that is the question an operator considering a move off the fixture host would ask. The figures are external on-demand list prices retrieved for this section (US regions), not values from the repository, and each option is priced at the smallest configuration that could run the workload. They exclude storage, public address, egress and tax, and none of them makes the service reachable off-host, since the bind at `server.js:3` refuses every non-loopback connection until that line is changed.

| Hosting option | Smallest viable configuration | Approximate monthly list price | Note |
|---|---|---|---|
| Single Linux virtual machine (as-built pattern) | 1 to 2 shared vCPU, 1 GiB | $3.80 to $12.26 | Closest match to the current single-host deployment; the measured 79.5 MB resident set fits the smallest tier |
| Serverless container task | 0.25 vCPU, 0.5 GB, continuous | $7.21 to $9.01 | Would require the loopback and port literals to be addressed first (§8.3) |
| Always-on managed container instance | 1 vCPU, 512 MiB | $44.71 to $49.93 before free-tier credit | Charges for an instance that is idle most of the time |
| Managed Kubernetes control plane alone | One cluster, no nodes included | $73.00, or $0 with the single-cluster credit at one provider | Adds orchestration the system cannot yet use (§8.4); node cost is additional |

Two readings follow from those numbers. The workload is too small for the price to be a design input — the entire running cost of any option above is one to two orders of magnitude below the $1,400 the delivered change was costed at. And the cheapest option is the one the system was built for: one host running one process, which is also the only option that works today without a code change.

### 8.2.3 High Availability, Security and Compliance in a Cloud Context

No high-availability design exists to move to a provider. The obstacles are properties of the code, not of the hosting: the literal port `3000` prevents a second instance coexisting on one host (`E-1`, verified), the loopback bind prevents any instance being reached from another host or a load balancer, and neither published path distinguishes a healthy process from one serving the wrong body, so a provider's health check could not be trusted to gate traffic (§6.5.3.1).

Cloud security and compliance controls are equally absent, and their absence is consistent: with no cloud account there is no identity, key, network policy, audit trail or data residency question to answer. The controls that do exist are host-level and minimal — loopback-only exposure, a stateless process, literal-only output, and a dependency tree installed from the public registry without a pin. The constraints recorded in §8.1.1.4 and the cross-cutting security position of §5.4.4 govern any move to a hosted environment, and the open delivery decision on how the server is started, supervised and reached is the point at which a hosting choice would be made.


## 8.3 Containerization

**Containerization is not applicable for this system.**

No `Dockerfile`, `.dockerignore`, Compose file, Kubernetes or Helm manifest, image reference or container runtime requirement is tracked. The runtime is a single 24-line module that starts in 82 ms on a stock Node.js runtime and needs one dependency tree of 4.6 MB, so a container would package two files and an install command and add a daemon, a registry and an image lifecycle to a deployment that currently consists of `node server.js`. The delivery documents treat the position as settled: `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` §5 states that nothing beyond Node.js and npm is needed — "no database, service, container or registry credential".

The decision not to containerise is not merely a matter of scale. Three properties of the code would have to be resolved before a container could serve traffic, and each of them is a change to `server.js` rather than to a build file.

| Constraint | Effect on a containerised deployment | Where it comes from |
|---|---|---|
| Loopback bind | A published container port would not reach the listener: the process accepts connections only on `127.0.0.1`, which inside a container namespace is not the published interface | `server.js:3`; verified refusal off-host; verified inert `HOST` |
| Fixed port | Port `3000` is a literal with no override, so two containers on a shared network namespace cannot both bind, and a platform that injects a port cannot be obeyed | `server.js:4`; verified inert `PORT` |
| Unpinned dependency resolution | `package-lock.json` records no `express` entry, so an image built today and one built tomorrow can differ; `npm ci` fails outright, and the documented install writes the parameter that suppresses lockfile creation | `package-lock.json:1-13`; verified `EUSAGE`; `E-13` |

| Additional gap | Consequence at build or run time |
|---|---|
| No `start` script and a `main` pointing at an absent `index.js` | An image entrypoint must be the explicit command `node server.js`; `node .` exits `1` |
| No health path | A container healthcheck can only probe `/` or `/good-evening`, and a status-only `200` check cannot tell a healthy instance from one answering the wrong body (§6.5.3.1) |
| No signal handler or connection drain | A stop signal cuts in-flight replies (`SIGTERM` exits `143`, verified), so a container stop or rolling replacement would drop the requests in flight |
| No CI to build an image | Nothing in the branch builds, tags, scans or pushes an artefact; any image would be built by hand |

### 8.3.1 What a Container Image Would Have to Contain

Should the fixture ever be containerised, the content is fully determined by the tracked files. The following is the minimal image contract the code implies, recorded as design input rather than as an existing artefact.

| Image element | Required value | Basis |
|---|---|---|
| Base runtime | A Node.js 18-or-newer image; the verified toolchain was Node.js `v22.23.5` and the delivery document names `v22.24.0` | `express@5.3.0` `engines`; Project Guide §5 |
| Build stage | None — no transpiler, bundler or code-generation step exists; a single-stage build is sufficient | `package.json:6-8`; `node --check` exits `0` |
| Copy set | `server.js`, `package.json`, `package-lock.json`, `README.md` — 2,540 bytes in total | `git ls-files` |
| Install command | `CI=true npm install --no-package-lock`, or `npm install --omit=dev` against a regenerated lockfile | Verified: 68 packages, `express 5.3.0`, tracked lockfile unchanged |
| Resulting size | 4.6 MB of `node_modules/` plus the base image; no build output to add | Measured |
| Entrypoint | `node server.js`, in the foreground | No `start` script; npm's implicit default is the same command |
| User | Non-root; the process needs no privilege, opens no file for writing and binds only a high loopback port | `server.js:1-24`; bind at `3000` is unprivileged |
| Exposed port | None would work as published, because of the loopback bind at `server.js:3` | Verified refusal off-host |

### 8.3.2 Image Versioning, Build Optimisation and Scanning

No image exists, so no versioning scheme, optimisation technique or scan is in force. What the repository does fix is the starting point for each:

| Concern | Present | Position if an image were introduced |
|---|---|---|
| Image versioning | No image, and no release tag in Git either — `git tag` returns nothing | The only truthful identifier available is the commit SHA; `package.json:3` carries a static `1.0.0` that has not changed across eight commits |
| Base image strategy | None | No base image is pinned anywhere; the runtime floor comes from the dependency's `engines` rather than from a chosen tag |
| Build optimisation | Nothing to optimise — no compile step, no assets, one dependency | The only lever is `--omit=dev`, and the tree is already production-only at 68 packages |
| Registry and credentials | None — no registry host, image name or credential in the tree | Nothing would be pushed by anything in the repository |
| Security scanning | None | The single datum available is the install's own audit output, "found 0 vulnerabilities", which is one observation at one moment, not a repeated control |
| Supply-chain reproducibility | Partial at best | Because the lockfile pins nothing, the same build command can produce different images, which is the outstanding install decision (Project Guide §3 row 2) |

The practical conclusion for an operator is that the container path begins with three commits — a configurable bind address, a configurable port, and a regenerated lockfile — and that until those exist, the supported distribution method remains the Git tree plus the documented install on a host (§8.1).


## 8.4 Orchestration

**Orchestration is not applicable for this system.**

No orchestrator is used and none could be configured from this repository: there is no Kubernetes, ECS, Nomad, Swarm or systemd definition in the tree, no cluster, no manifest and no scheduling unit. The deployment is one foreground process on one host (`server.js:20`), and no mechanism exists to start, stop, replicate, place, restart or roll it.

The obstruction is not the absence of a manifest. Every input an orchestrator needs is either missing or contradicted by the code, and each blocking item is a property of `server.js` rather than of the deployment tooling.

| Orchestration prerequisite | As-built position | Evidence |
|---|---|---|
| A replicable unit | A replica cannot bind: port `3000` is a literal, so a second process on the same host or pod exits `1` with `EADDRINUSE` | `server.js:4, 20`; verified |
| Advertisable network endpoint | The bind is `127.0.0.1`; a service VIP, pod IP or ingress route would have nowhere to forward to | `server.js:3`; verified off-host refusal |
| A probe that reflects process state | The only probe targets are `/` and `/good-evening`, and each returns the same literal `200` whether the process is healthy or serving the wrong body; every candidate health path returns `404` | §6.5.3.1; 15 candidate paths probed |
| A metric to autoscale on | No metric, counter or exporter exists; `/metrics` answers `404` | §6.5.2.1 |
| Configuration injection | `PORT`, `HOST` and `NODE_ENV` have no effect on the listener; the coordinates are `const` literals | `server.js:3-4`; verified under override |
| Graceful termination | No `SIGTERM` or `SIGINT` handler and no `server.close`, so a stop cuts in-flight replies and a rolling replacement would drop them | `SIGTERM` exits `143`, verified; `E-11` |
| A start contract for the platform | No `start` script, no entrypoint, no unit file; `node .` fails because `main` names an absent `index.js` | `package.json:5-8`; verified |

### 8.4.1 Cluster Architecture and Deployment Strategy

No cluster architecture exists, and there is nothing to place in one. The unit of deployment is the Git tree on one host; the strategy is replacement in place — stop the process, replace the files, install, start — with downtime equal to the relaunch interval (100 ms from spawn to the first `200` measured on this host) and with in-flight replies lost because no drain exists. Blue-green cannot be attempted because a second instance cannot bind port `3000`; canary and rolling strategies cannot be attempted because they require two instances serving at once and a probe that could decide between them.

| Strategy | Available | Blocking reason |
|---|---|---|
| Rolling replacement | No | Two instances cannot coexist; neither published path distinguishes a good instance from a bad one |
| Blue-green | No | The standby blue or green instance cannot bind the literal port on the same host and cannot be reached from another host |
| Canary | No | No traffic-shaping component, no replicas and no comparative health signal |
| Replacement in place | Yes — the only available shape | Stop, copy the tree, install, launch, assert both replies |

### 8.4.2 Auto-Scaling and Resource Allocation Policies

No auto-scaling rule can be written, and §6.1.3.2 records the prerequisite table behind that statement: no metric to trigger on, no controller able to add instances, no replicable unit, no trustworthy health signal and no pipeline to deliver one. The scale-out action an autoscaler would take would fail at the bind, and its scale-in decision would rest on a signal that cannot distinguish a misbehaving instance from a healthy one.

Resource allocation policies are equally absent, and their absence is a property of the code rather than an omission: the process declares no CPU or memory request, sets no limit on itself, and exposes no configuration that could accept one. The figures any future limit would be derived from are the measured ones.

| Allocation input | Measured value | Use |
|---|---|---|
| Resident memory, idle | 63,592 kB (`VmRSS`) | Floor for any memory limit |
| Resident memory after 700 requests | 79,488 kB, with thread count, descriptor count and stdout volume unchanged | Headroom above the idle floor, since heap growth is one-time |
| Virtual size | 1,019,028 kB (`VmSize`) | Address-space reservation only; a limit set near it would be meaningless |
| Threads and descriptors | 7 threads, 22 open descriptors, 0 child processes | No per-connection thread or descriptor growth observed |
| CPU demand | One event loop, synchronous handlers, 0.15 ms median reply | 1 shared vCPU is sufficient; a CPU limit below one core would only add cold-start latency |
| Concurrency carried | 100 concurrent requests all `200` in 15 ms wall time, against a 511-entry accept queue | Capacity is bounded by the single listener, not by allocation |

An orchestrator would also be unable to observe the only readiness signal the system produces. `server.once('listening')` writes its 41-byte line to stdout once per process lifetime (`server.js:22-24`), which a platform can capture as a log line but which no probe endpoint can query — so a platform's readiness gate would have to be built from an HTTP assertion on the body of `/` rather than from a status code, and its liveness gate would have to accept that a live-but-wrong instance is indistinguishable from a healthy one without reading the body.


## 8.5 CI/CD Pipeline

No pipeline exists in either direction. No `.github/workflows` directory, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci` configuration, Azure Pipelines file or other CI definition is tracked; the only Git hooks present are the `.sample` files Git ships with, so nothing runs on commit, push or merge; and `package.json`'s `scripts` object contains a single entry that always fails. Sub-sections 8.5.1 and 8.5.2 record, for each element a build and deployment pipeline would contain, the as-built position and the constraints any pipeline would inherit from the branch. Where a stage is written out as a command and a pass criterion, it is a **recommendation grounded in verified behaviour**, not an existing job.

### 8.5.1 Build Pipeline

#### 8.5.1.1 Source Control Triggers

No trigger is configured. The events that have actually moved this repository are human ones: a commit to a branch, and the pull-request merge that produced `efe3107`. The host would support automation — `origin` is `https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git` — but no workflow definition is tracked, no webhook or bot identity appears, and no tag exists to trigger a release.

| Trigger type | Configured | What serves in its place |
|---|---|---|
| Push to a branch | No | A developer running the commands by hand |
| Pull request opened or updated | No | Human review of the three commits above `9a12e26` (Project Guide §3 row 1) |
| Merge to the integration branch | No | Commit `efe3107`, "Merge pull request #1", on `abk-8313-qa` |
| Tag or release | No | Zero tags exist, so no release event is possible today |
| Scheduled | No | Nothing periodic runs anywhere in the repository |
| Git hook | No | Only `.sample` files under `.git/hooks` |

#### 8.5.1.2 Build Environment Requirements

A pipeline would need exactly what the delivery document's run instructions assume, and nothing more.

| Requirement | Value | Source |
|---|---|---|
| Runtime | Node.js 18 or newer; verified `v22.23.5`; the delivery document names `v22.24.0` | `express@5.3.0` `engines`; Project Guide §5 |
| Package manager | npm `11.21.3` verified | `npm --version` |
| Network egress | HTTPS to the public npm registry, at install time only; no credential | `package.json:11-13` |
| Disk | 4.6 MB for the installed tree plus 2,540 bytes of source | Measured |
| Loopback interface | Required for the smoke test; port `3000` must be free, or the job runs in a private network namespace (`unshare -rn`) as the delivery's own recipe does | `server.js:3-4`; Project Guide §5 |
| Services | None — no database, broker, cache, container daemon or cloud credential | Project Guide §5; `server.js:1` |
| Approval of the toolchain | None at present: `package.json` declares no `engines`, so a job on an unsupported Node.js version would fail at runtime rather than at install | `package.json:1-13` |

#### 8.5.1.3 Dependency Management

The manifest and the lockfile disagree, and that disagreement is the single decision a pipeline must encode.

| Aspect | Position | Evidence |
|---|---|---|
| Declared dependency | One — `express ^5.0.0`, which expands to 68 installed packages through 27 direct Express dependencies | `package.json:11-13`; measured install |
| Lockfile state | `lockfileVersion` 3 with only the root package entry, so no `express` version is pinned | `package-lock.json:1-13` |
| `npm ci` | Fails: `EUSAGE`, "Missing: express@5.3.0 from lock file", exit `1` | Verified |
| Plain `npm install` | Rewrites the tracked lockfile, which the delivery requires to stay byte-identical (`A-005`) | `package.json`; Project Guide §5 |
| Documented install | `CI=true npm install --no-package-lock` — exit `0`, 68 packages, `express 5.3.0`, "found 0 vulnerabilities", tracked lockfile sha256 `46f7913c…14612` unchanged | Verified |
| Private registry or vendored copy | None — no `.npmrc`, no vendored tree, no offline mirror | `git ls-files` |
| Cache configuration | None | No pipeline exists to hold one |

The Project Guide records 65 packages for the same install where this verification and §3.6.2 observed 68; the difference does not change the conclusion, which is that the installed tree is resolved at install time and the count is not a fixed property of the repository.

#### 8.5.1.4 Artefact Generation and Storage

There is no build, so there is no generated artefact. Nothing is transpiled, bundled, minified or code-generated, and the manifest declares no `build` script.

| Artefact concern | Position | Evidence |
|---|---|---|
| Build output | None — the four tracked files are the runtime | `git ls-files`; `node --check server.js` exits `0` |
| Container image | None (§8.3) | No Dockerfile |
| Package publication | None — no `files` or `publishConfig` field, no registry credential, and `main` names an absent `index.js`, so the package could not be consumed through its declared entry point either | `package.json:1-13`; verified `node .` exits `1` |
| Artefact store | The Git remote `origin` only | `git remote -v` |
| Reproducibility | Partial — the tree is reproducible from a commit, the dependency tree is not | `package-lock.json:1-13` |

#### 8.5.1.5 Quality Gates

No gate is configured, and the one candidate the manifest offers cannot serve: `npm test` prints `Error: no test specified` and exits `1`, which would fail every job that ran it. The gate that does exist is a syntax check, and it is the only automated check the branch supports.

| Candidate gate | Usable | Outcome on this branch |
|---|---|---|
| `npm test` | No | Prints `Error: no test specified`, exits `1`; no suite exists |
| `node --check server.js` | Yes | Exits `0`; catches syntax errors only, not a changed reply |
| Lint, format or type check | No | No such dependency or configuration is tracked |
| Dependency audit as a gate | No | The install reports "found 0 vulnerabilities", which is an audit report rather than an enforced threshold |
| Licence or SBOM check | No | Nothing configured |
| Contract assertion on both replies | Would be the meaningful gate, and does not exist | Both replies are unguarded (`C-004`, `C-007`) |

The verification that stood in for gates on the delivered change was manual and is recorded in the Value Report as nine reviews, eight test runs and one issue found. The Project Guide's third open decision — add a test suite, a linter or a type check — is the point at which a real gate would arrive.

**Table 8.5.1-A — Minimal pipeline consistent with the branch (recommended; no such pipeline is tracked).**

| Stage | Command | Pass criterion |
|---|---|---|
| Checkout | `git checkout <commit>` | The commit under review is present |
| Runtime select | Provision Node.js 18 or newer | `node --version` reports 18+; the only place the version can be enforced, since `package.json` declares no `engines` |
| Install | `CI=true npm install --no-package-lock` | Exit `0`; `package-lock.json` hash unchanged; `express` resolves to a 5.x |
| Syntax gate | `node --check server.js` | Exit `0` |
| Smoke test | Start `node server.js` inside a private loopback namespace; probe both paths | The 41-byte readiness line appears; `/` returns `200`, `text/plain`, 14 bytes; `/good-evening` returns `200`, `text/plain`, 13 bytes; an unpublished path returns `404` |
| Artefact | None to store | The commit identifier is the artefact |

### 8.5.2 Deployment Pipeline

#### 8.5.2.1 Deployment Strategy

No deployment is automated, and the only strategy the system can perform is **replacement in place** on the one host: stop the running process, place the tree, install the dependency, launch, wait for the readiness line, assert both replies. Blue-green, canary and rolling strategies are each impossible for the reasons recorded in §8.4.1 — a second instance cannot bind the literal port, the bind is loopback-only, and neither published path distinguishes a healthy instance from a misbehaving one.

| Property of the strategy | Value | Evidence |
|---|---|---|
| Downtime shape | Stop-start on one host; the outage is the relaunch interval | `E-11`; single instance per host |
| Measured relaunch | 100 ms from spawn to the first `200`; 82 ms to the readiness line | Verified |
| In-flight requests at switchover | Lost — no signal handler and no `server.close`; `SIGTERM` exits `143` | Verified |
| Dependency step in a redeploy | Re-run when `node_modules/` is absent: 737 ms measured | Verified |
| State to migrate | None — nothing is persisted, so a replacement needs no cutover step | §3.5 |

#### 8.5.2.2 Environment Promotion Workflow

There is no environment to promote to and no promotion job. What exists is the branch path recorded in §8.1.2.3: a change branch above `9a12e26`, a human review, and a merge into `abk-8313-qa` as commit `efe3107`. The gate is the review, 0.5 hours, recorded as blocking release; nothing else stands between the branch and an operator's chosen host.

| Promotion step | Mechanism today | Gate |
|---|---|---|
| Change integration | Commits on the `blitzy-ad00fac4-…` branch above `9a12e26` | None automated |
| Review | Human read of three commits, both recorded divergences decided | Review and merge, 0.5 h, blocking release (Project Guide §3 row 1) |
| Merge | `efe3107`, "Merge pull request #1", on `abk-8313-qa` | Human |
| Deployment to a host | Copy the tree, run the install, run `node server.js` | None; no target environment is configured |
| Environment-specific configuration | None exists to promote — the coordinates are literals in source | `server.js:3-4` |

#### 8.5.2.3 Rollback Procedures

No automated rollback exists, and none is needed in the form most pipelines provide, because a rollback here is a revert of source plus a relaunch: the process holds no state and writes nothing, so the previous behaviour is restored as soon as the previous file is running again.

| Rollback case | Action | Limit |
|---|---|---|
| Bad behaviour released | `git revert` the offending commit, or check out the previous commit, then relaunch and assert both replies | The dependency version is not rolled back with the tree, because the lockfile pins nothing: the same install command resolves the newest 5.x either way |
| Failed start on a new version | Correct the fault class first — `E-1` port held (`R-1`), `E-2` module unresolvable (`R-2`) — then relaunch | A failed start prints no readiness line and exits `1`, so it cannot be mistaken for a good deployment |
| Broken reply contract | Restore the last commit whose two literals were correct, relaunch, assert both bodies | Nothing inside the repository detects the breakage; only a caller or probe does |
| Requests lost during the change | None recoverable | In-flight replies are cut on stop; there is no drain and no retry inside the system |

#### 8.5.2.4 Post-Deployment Validation

No validation job exists; the checks below are the complete set the system supports, and each was verified on this host. Because a live-but-wrong instance answers `200` on both published paths exactly as a healthy one does, a status-only check is not sufficient — the media type and the body length must be asserted.

| Check | Command or signal | Pass criterion |
|---|---|---|
| Start succeeded | Captured stdout of the launch | The 41-byte line `Server running at http://127.0.0.1:3000/` appears, typically within 100 ms of spawn |
| Home route contract | `curl -i http://127.0.0.1:3000/` | `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!` |
| Second route contract | `curl -i http://127.0.0.1:3000/good-evening` | `200`, `Content-Type: text/plain`, `Content-Length: 13`, body `Good evening` |
| Rejection still in force | `curl -i http://127.0.0.1:3000/nope` | `404` from Express's default handler, not the home-page reply |
| Single instance | Attempt a second launch | It exits `1` with `EADDRINUSE` and prints no readiness line — evidence the intended process holds the port |
| Reachability boundary | Connect from another host or from the host's own non-loopback address | Connection refused — the deployment has not widened its exposure |

#### 8.5.2.5 Release Management Process

No release process exists: zero tags, no release record, no changelog and no version bump. `package.json:3` has read `1.0.0` since the first commit, so the manifest version does not identify a release and the commit identifier is the only truthful version marker. The unit of release in this repository is the merge commit, and the branch layout means that unit has not reached `main`: `main` at `edfc6e8` carries the pre-Express server and a `userService.js` module, while the documented state sits on `abk-8313-qa` at `efe3107`.

| Release-management element | Position | Evidence |
|---|---|---|
| Version identifier | Commit SHA only; `1.0.0` is static across all eight commits | `package.json:3`; `git log` |
| Tag or release record | None | `git tag` returns nothing |
| Changelog | None | No such file tracked |
| Release gate | Human review and merge; two of the four open decisions (the merge itself, and the install path) bear on release | Project Guide §3 |
| Release artefact | The Git tree | §8.5.1.4 |
| Deployment record | None — no deployment has been logged anywhere, and the repository has no facility to log one | No file is written at runtime |


## 8.6 Infrastructure Monitoring

No infrastructure monitoring exists in this system: no agent, exporter, collector, telemetry backend, dashboard definition, alert rule or notification channel, and no dependency through which one could be added (`package.json:11-13`). Section 6.5 records that absence in full, including the thresholds an external observer would set; this sub-section records only what it means at the infrastructure layer, where every metric is a measurement an observer takes from outside the process rather than a figure the process publishes.

| Monitoring area | As-built position | Detail in |
|---|---|---|
| Resource monitoring | Host-level observation of the process only; the process publishes no resource figure | §8.6.1 |
| Performance metrics collection | Client-side probe timing; no metric path exists | §8.6.2 |
| Cost monitoring and optimisation | No cost telemetry, no billing integration and no tagging; running cost is $0 | §8.6.3 |
| Security monitoring | No access log, no authentication and no audit trail; the loopback bind is the only control | §8.6.4 |
| Compliance auditing | No audit record; `git log` is the only durable history | §8.6.5 |

### 8.6.1 Resource Monitoring Approach

Resource figures exist only because the operating system attributes them to the process. Nothing in `server.js` reads or publishes a counter, so an observer must watch the host, capture the launch streams, and keep what it observes, because the process retains nothing.

| Signal | How an observer obtains it | Measured baseline |
|---|---|---|
| Resident memory | `/proc/<pid>/status` `VmRSS` and `VmHWM` | 63,592 kB at idle; 79,488 kB after 700 sequential requests |
| Virtual size | `/proc/<pid>/status` `VmSize` | 1,019,028 kB — address-space reservation, not consumption |
| Threads and descriptors | `VmThreads` / `/proc/<pid>/fd` count | 7 threads, 22 descriptors, unchanged across 700 requests |
| Child processes | Process table | 0 — no cluster, no worker, no child process |
| Port occupancy | `ss -ltnp` | Exactly one listener, `127.0.0.1:3000`, backlog 511 |
| Start success and restart churn | Captured stdout of the launch | One 41-byte line per successful start; none on a failed bind |
| Fault class | Captured exit status and stderr | Exit `1` with a 626-byte `EADDRINUSE` report; exit `143` on `SIGTERM`, `130` on `SIGINT` |
| Disk footprint | Directory size | 2,540 bytes of source, 4.6 MB of `node_modules/`, nothing written at runtime |

Two properties of that set matter operationally. Output volume is not a load signal: stdout stayed at 41 bytes and stderr at 0 bytes across 700 requests, so log volume cannot stand in for traffic. And the resident set is the only resource that moved at all under load, which makes it the single useful capacity indicator on the host.

### 8.6.2 Performance Metrics Collection

No metric is collected, stored or exposed. `/metrics` and fourteen other candidate paths were probed and each returned the framework's `404` (§6.5.3.1), so the only quantitative view available is the caller's own timing, and the only infrastructure-level performance signal is the startup interval.

| Performance signal | Instrumentation | Measured value |
|---|---|---|
| Launch to readiness | Timestamp of spawn against the readiness line on stdout | 82 ms in this verification; 76 to 90 ms across three earlier runs |
| Relaunch to first `200` | Timestamp of spawn against the first successful probe | 100 ms |
| Request service time | Client timing on a reused connection | Median 0.15 ms, p95 0.60 ms, maximum 8.96 ms over 300 requests on `/` |
| Concurrency absorbed | Parallel client burst with every reply asserted | 100 of 100 requests `200` in 15 ms wall time |
| Connection budgets | Runtime defaults, observable in responses | `Keep-Alive: timeout=5`, idle teardown about 6.0 s, `408` on stalled headers about 88.6 s |

No latency, throughput or availability target exists against which any of those figures could be judged (constraint `C-010`), so there is nothing to alert on and no trend to keep. The recommended observer configuration — probe intervals, assertion sets and thresholds set well above these baselines — is recorded in §6.5.2.4 and §6.5.3.1 and is not repeated here.

### 8.6.3 Cost Monitoring and Optimisation

There is no cost telemetry of any kind: no billing integration, no resource tagging, no quota, no usage report and no spend alert. The running cost of the system as built is zero incremental infrastructure — one existing host running one process — and the only recorded cost is engineering effort: 14 hours, $1,400 at $100 an hour, as accounted in the Value Report.

| Cost dimension | Position |
|---|---|
| Metered resource | None — nothing is provisioned, so nothing bills per hour or per request |
| Attribution and tagging | None; no tag, label or cost-allocation key exists anywhere in the repository |
| Utilisation figure | Not recorded; the process's 63.6 to 79.5 MB resident set and one loopback socket are the whole of its demand |
| Optimisation lever available today | None — the system already consumes the minimum: no cloud resource, no container, no orchestration plane, no monitoring agent |
| Cost risk if hosted | Idle capacity: the workload is too small to use a priced unit efficiently, so any always-on cloud option would bill mostly for idleness (§8.2.2) |

The optimisation conclusion is architectural rather than operational: nothing in the deployment can be made cheaper by configuration, because nothing in it is configured or metered. Any change in cost would come from a code change that widens the bind or the port, at which point the hosted-option table in §8.2.2 becomes the relevant comparison.

### 8.6.4 Security Monitoring

No security monitoring exists. There is no access log — `req` is never read at `server.js:8` or `server.js:14`, so no request's origin, method, path or status is recorded anywhere; no authentication or authorisation, so no failed-login signal could exist; no intrusion detection, web application firewall, rate limiter or anomaly rule; and no event that would reach a security information and event management system.

| Security observation | As-built position | What an operator can verify |
|---|---|---|
| Network exposure | Loopback-only bind, fixed in source and unaffected by environment variables | Connect from a non-loopback address and confirm refusal (`curl` exit `7`) |
| Transport | Plain HTTP with no TLS option in the code | Response carries no TLS and no redirect; nothing to inspect |
| Information disclosure | `X-Powered-By: Express` on every reply; the default `404` echoes the requested path inside an escaped `<pre>` block | Read the response headers; no code change can suppress them, since no middleware is mounted |
| Request activity | Nothing recorded, at any level | Only the caller's or prober's own record of what it sent and received |
| Supply chain | One dependency installed from the public registry with no pin; the install's own audit output is the only datum | The install reported "found 0 vulnerabilities" on one occasion; a repeat install resolves whichever 5.x the registry serves |
| Credential exposure | None — no secret, token or key is read, stored or transmitted | No `.env`, `.npmrc` or credential file is tracked |

The security posture is therefore static by construction and cannot drift: the exposure boundary is a source literal, so a compromised instance cannot widen it, and an audit of the running system reduces to reading the tracked files. What no observer can establish is whether requests arrived, from where, or how many were rejected — the class of evidence a security event would depend on is not produced by the system at all.

### 8.6.5 Compliance Auditing

No audit trail exists in the repository or at runtime: the process writes no file, retains no request record and publishes no event, so there is nothing to retain, review or produce on request. Two distinctions worth recording are that no regulated data passes through the system (§8.1.1.4), so no data-access auditing requirement can attach to it, and that no audit evidence could be generated retroactively — a past launch's readiness line, stderr text and exit status survive only if whoever launched it captured them.

| Audit evidence | Available | Limit |
|---|---|---|
| Change history | `git log` — 8 commits, one merge commit, one remote | No hooks run on commit or push, and no signature or approval record is preserved in the tree |
| Change review | Human review of the three delivered commits; 9 reviews, 8 test runs and 1 issue found recorded for the change | A delivery record, not a runtime record, and not attached to a tagged release |
| Runtime activity | None | Nothing is written at runtime; the only observer-side record is what an external probe or supervisor stored |
| Access control evidence | None — no authentication and no identification of callers | Requests arrive over loopback with no identity attached |
| Configuration state | The tracked source is the configuration | Auditable only by reading the commit; no runtime attestation exists |

The practical consequence is that any audit of this system is an audit of the repository: the commit that is running, the install it resolved, and whatever output the operator captured at launch. §6.5.4 records the six runbooks those captured artefacts support.


## 8.7 Required Diagrams

The four diagrams below record the as-built infrastructure position. Because the deployed estate is one host and one process, each diagram also marks the layers that do not exist, so a reader can see the whole estate and its gaps in one view. Solid edges are paths that exist and were verified; dashed edges are install-time steps or paths the code prevents.

### 8.7.1 Infrastructure Architecture Diagram

**Diagram 8.7.1-A — Infrastructure architecture: one host, one process, one dependency install, and six layers that do not exist.**

```mermaid
flowchart TB
    Operator["Operator or reviewing engineer"]
    Harness["Integration harness<br/>same host or shared network namespace"]

    subgraph Host["One host - the whole deployed estate"]
        Tree["Git checkout<br/>4 tracked files, 2,540 bytes"]
        Deps["node_modules/<br/>68 packages, 4.6 MB"]
        subgraph Process["One Node.js process - node server.js"]
            Bind["app.listen(3000, 127.0.0.1)<br/>server.js:20"]
            Listen["CMP-1 listener<br/>127.0.0.1:3000, backlog 511"]
            App["CMP-2 Express application"]
            Handlers["CMP-3 handlers<br/>/ and /good-evening"]
            Reject["CMP-4 default 404"]
            Ready["CMP-5 readiness line<br/>41 bytes on stdout"]
        end
    end

    Registry["Public npm registry<br/>registry.npmjs.org"]
    subgraph Absent["Layers with no artefact in the repository"]
        NoCloud["No cloud account, SDK or credential"]
        NoImage["No Dockerfile or image"]
        NoOrch["No orchestrator, cluster or manifest"]
        NoPipe["No CI/CD definition and no git hook"]
        NoMon["No agent, exporter or backend"]
        NoEnv["No dev, staging or production environment"]
    end

    Operator -->|"install: CI=true npm install --no-package-lock"| Tree
    Tree -->|"resolves into"| Deps
    Registry -.->|"install time only, no credential"| Deps
    Operator -->|"launch: node server.js"| Bind
    Bind -->|"binds the literal coordinates"| Listen
    Listen -->|"request event"| App
    App -->|"matched path"| Handlers
    App -->|"no layer matched"| Reject
    Listen -->|"listening event, once"| Ready
    Harness -->|"HTTP/1.1 GET over loopback"| Listen
    Handlers -->|"200 text/plain, 14 or 13 bytes"| Harness
    Reject -->|"404 text/html with framework headers"| Harness
    Ready -->|"stdout capture"| Operator
```

Reading notes. Everything inside `Host` is the deployed estate, and it is one machine: there is no second host, no replica, no managed service and no network hop between any two nodes inside it. The `Process` group is the deployable unit — a single foreground process whose configuration is two source literals (`server.js:3-4`). The single dashed edge into it is the only external dependency the system has: npm resolves `express ^5.0.0` into `node_modules/` before the process exists, and nothing is fetched afterwards (`server.js:1` is the only import). The `Absent` group names the six layers a typical deployment would contain and this one does not — cloud account, image, orchestrator, pipeline, monitoring backend and environments — and it has no edges because none of them participates in a request, a start or a failure.

### 8.7.2 Deployment Workflow Diagram

**Diagram 8.7.2-A — Deployment workflow: the manual path from commit to a verified running instance, with the two fatal start classes and the rollback loop.**

```mermaid
flowchart TB
    Commit["Commit to a change branch"] --> Review{"Human review of the<br/>three commits?"}
    Review -->|"changes requested"| Commit
    Review -->|"approved"| Merge["Merge into abk-8313-qa<br/>commit efe3107"]
    Merge --> HostPick["Choose the host and a<br/>Node.js 18 or newer runtime"]
    HostPick --> HasDeps{"Is node_modules/<br/>present?"}
    HasDeps -->|"no"| Install["CI=true npm install --no-package-lock<br/>exit 0, 68 packages, lockfile unchanged"]
    HasDeps -->|"yes"| Check["node --check server.js<br/>exit 0"]
    Install --> Check
    Install -.->|"npm ci instead: EUSAGE, exit 1, nothing installed"| Abort["Install aborted"]
    Check --> Launch["node server.js in the foreground"]
    Launch --> Ready{"Readiness line<br/>on stdout?"}
    Ready -->|"no: exit 1, stderr stack, stdout empty"| Fault{"Which fault class?"}
    Fault -->|"EADDRINUSE"| FreePort["R-1 free 127.0.0.1:3000"]
    Fault -->|"Cannot find module 'express'"| Reinst["R-2 install the dependency"]
    FreePort --> Launch
    Reinst --> Launch
    Ready -->|"yes: 41-byte line, about 100 ms after spawn"| Probe{"Assert both published replies"}
    Probe -->|"wrong status, media type or length"| Revert["Restore the previous commit and relaunch"]
    Probe -->|"200 text/plain, 14 and 13 bytes"| Live["Running: one instance, loopback only"]
    Revert --> Launch
    Live --> Stop["Stop or crash: SIGTERM exits 143<br/>in-flight replies cut, no drain"]
    Stop --> Relaunch["Relaunch: 100 ms to the first 200"]
    Relaunch --> Launch
```

Reading notes. There is no automation anywhere on this path; each node is a human action or a check a person runs, and the two gates that exist are the review and the reply assertion. The install branch is the one place a pipeline would make a decision: `npm ci` cannot be used against the tracked lockfile, so the node `Install` names the only command that succeeds and reports the lockfile hash as its invariant. The readiness fork is the system's only reliable negative signal — a failed bind or an unresolvable dependency exits `1` with an empty stdout, so the two `R-` recovery procedures return to the launch node rather than to a partial state. The `Revert` node closes the loop that replaces an automated rollback: restoring the previous commit and relaunching is the whole of it, because nothing is persisted. The last two nodes record the limit of the strategy — a stop cuts in-flight replies, and the downtime of a change is the relaunch interval.

### 8.7.3 Environment Promotion Flow

**Diagram 8.7.3-A — Environment promotion: a branch topology plus one pull-request merge, two launch contexts, and no environments.**

```mermaid
flowchart LR
    subgraph Branches["Branch topology - the only promotion mechanism in the repository"]
        Pre["origin/Fllow-branch<br/>9a12e26, node:http server"]
        Change["blitzy-ad00fac4-...<br/>3 commits above 9a12e26"]
        Integ["abk-8313-qa<br/>efe3107, merge of PR #1"]
        MainLine["main<br/>edfc6e8, pre-Express plus userService.js"]
    end

    subgraph Contexts["Launch contexts the repository describes"]
        Local["Foreground run on a shared host<br/>port 3000 may already be held"]
        Private["Private loopback run<br/>unshare -rn, used for verification"]
    end

    subgraph Missing["Environments that do not exist"]
        NoDev["No development environment"]
        NoStage["No staging environment"]
        NoProd["No production environment"]
        NoTag["No tag, release record or changelog"]
        NoConfig["No environment-specific configuration"]
    end

    Pre -->|"predecessor"| Change
    Change -->|"human review, 0.5 h, blocking release"| Integ
    Integ -.->|"never merged"| MainLine
    Integ -->|"copy tree, install, launch"| Local
    Integ -->|"copy tree, install, launch"| Private
```

Reading notes. The promotion path in this repository is a branch path, not an environment path: `Pre` to `Change` to `Integ` is the sequence a delivery takes, and its only gate is the human review, which the Project Guide records as the one remaining task with planned hours and the only one that blocks release. The dashed edge to `MainLine` is a divergence rather than a promotion — `main` at `edfc6e8` carries the pre-Express server and a `userService.js` module that the documented branch does not, so nothing promotes into `main` and the change has never been merged there. The two `Contexts` nodes are the closest thing to environments the repository describes: the same tree, installed and launched two different ways, with no configuration difference between them — which is why the `Missing` group can be empty of edges. A development, staging or production environment would differ only in its Node.js version and in whichever `express` 5.x the registry served, because no other value varies between hosts.

### 8.7.4 Network Architecture Diagram

**Diagram 8.7.4-A — Network architecture: one loopback listener, kernel-enforced refusal off-host, and no runtime egress.**

```mermaid
flowchart LR
    SameHost["Same-host client or harness"]
    OffHost["Any off-host client"]

    subgraph HostNet["Host network namespace"]
        subgraph LoopbackNet["Loopback interface 127.0.0.1"]
            Sock["Single listening socket<br/>127.0.0.1:3000, backlog 511"]
        end
        Nic["Host network interface"]
        Proc["One Node.js process<br/>one event loop, 0 child processes"]
    end

    Queue["Kernel accept queue<br/>511 pending connections"]
    NoEgress["No outbound socket at runtime"]
    Registry["registry.npmjs.org over HTTPS"]

    SameHost -->|"TCP connect, keep-alive reuse"| Queue
    Queue --> Sock
    Sock --> Proc
    Proc -->|"200 text/plain or 404 text/html"| SameHost
    OffHost -->|"TCP connect"| Nic
    Nic -->|"refused before the process is involved (E-10)"| OffHost
    Proc -.->|"no egress edge exists"| NoEgress
    Proc -.->|"install time only, before the process runs"| Registry
```

Reading notes. The entire inbound path is the loopback interface: a same-host caller's connection enters the kernel accept queue of 511 entries and drains into the single process, because the bind is the literal `127.0.0.1` (`server.js:3`) and no configuration path widens it — a connection from the host's own non-loopback address was refused with `curl` exit `7`, so the `Nic` branch never reaches the process (`E-10`). The two dashed nodes are the network facts an infrastructure reader most often needs stated: the process opens no outbound socket at runtime, because `server.js:1` is its only import, and the registry connection belongs to the install step, which finishes before the process starts. No proxy, load balancer, ingress, firewall rule, DNS name, tunnel or internet gateway appears in the diagram because none is configured or required: the connection budgets that bound a session are the runtime defaults — `Keep-Alive: timeout=5` advertised, idle sockets destroyed after about 6.0 s, `408` on stalled headers at about 88.6 s.


## 8.8 References

**Repository files cited as evidence.**

- `server.js` — the entire deployed runtime: the single `express` import (line 1), the two bind literals `127.0.0.1` and `3000` (lines 3-4), the two `app.get` registrations and their literal replies (lines 8-18), the `app.listen` bind (line 20), and the one-shot `listening` readiness line (lines 22-24) that is the only log output the system produces.
- `package.json` — package identity, static version `1.0.0` (line 3), the `main` entry naming an absent `index.js` (line 5), the single `test` script that exits `1` (line 7), author `hxu` and MIT licence (lines 9-10), the one dependency `express ^5.0.0` (lines 11-13), and the absence of `engines`, `start`, `build`, `files` and `publishConfig`.
- `package-lock.json` — `lockfileVersion` 3 with only the root package entry (lines 1-13), establishing that no `express` version is pinned and that `npm ci` fails.
- `README.md` — project name `hao-backprop-test` (line 1) and "test project for backprop integration. Do not touch!" (line 2), the change-control constraint `C-001` behind every maintenance statement in this section.
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — §3 work remaining (the four open decisions, including the install path and how the server is started, supervised and reached), §4 divergences, §5 run instructions (Node.js `v22.24.0` with npm `11.21.3`, "no database, service, container or registry credential", `CI=true npm install --no-package-lock`, the `unshare -rn` private-loopback recipe, and the 65-package install figure that this verification and §3.6.2 observed as 68).
- `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — 14 engineer-hours, $1,400 at $100 an hour, 14 billed code lines across two files, and the verification counts of 9 reviews, 8 test runs and 1 issue found, used in §8.2.2 and §8.6.3.
- `blitzy/documentation/Technical Specifications.md` — the specification written against the pre-Express revision; used for change control only and never as evidence of current behaviour.
- Repository root — confirmed by `git ls-files` and a filesystem sweep to hold four tracked code and configuration files plus `blitzy/`, with no Dockerfile, Compose file, YAML or TOML manifest, Terraform module, Helm chart, `Procfile`, `.conf` file, `.github` directory, `.gitignore` or `.npmrc`.
- `.git/hooks` — contains only Git's `.sample` files, confirming that no hook runs on commit, push or merge.
- `node_modules/` — absent from the checkout and produced only by the install; 68 packages, 4.6 MB, resolved in an isolated copy so the tracked lockfile stayed byte-identical.

**Version-control evidence.**

- Branch `abk-8313-qa` at `efe3107` ("Merge pull request #1"), 8 commits dated 2026-12-28 to 2026-12-29 — the documented state and the subject of every statement in this section.
- Branch `main` at `edfc6e8` ("Create userService.js") — carries the pre-Express server and a `userService.js` module, and lacks the Express change; the reason §8.7.3 records a divergence rather than a promotion.
- `origin/Fllow-branch` at `9a12e26` — the predecessor `node:http` server.
- Remote `origin` = `https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git` — the only distribution channel and the only artefact store.
- `git tag` returns nothing — establishing that no release marker exists, so the commit SHA is the only release identifier.

**Published sections cross-referenced by this section.**

- Section 1.2 (System Overview) — predecessor state and the per-route contract the deployment must preserve.
- Section 2.4 (Implementation Considerations) — constraints `C-001` to `C-010` and assumptions `A-001` to `A-006`, in particular `C-001` (do not reshape the fixture), `C-002` (immovable bind literals), `C-003` (neither `npm ci` nor a plain `npm install`), `C-005` (no usable entry point or start script), `C-006` (one instance per host), `C-008` (readiness from `listening`) and `C-010` (no performance or availability target).
- Section 3.5 (Databases & Storage) — no data store, cache or session state, which is why the recovery point objective is not applicable.
- Section 3.6 (Development & Deployment) — toolchain versions (§3.6.1), the absent build system (§3.6.2), containerisation (§3.6.3), CI/CD (§3.6.4), the verified run procedure (§3.6.5) and the deployment posture (§3.6.6).
- Section 4.1 (System Workflows) — error states `E-1` to `E-14` and recovery procedures `R-1` to `R-4` referenced throughout §8.5 and §8.7.2.
- Section 5.4 (Cross-Cutting Concerns) — §5.4.4 response headers and disclosure, §5.4.5 performance and the absence of targets, §5.4.6 disaster recovery.
- Section 6.1 (Core Services Architecture) — the single-service topology, the scale-out blockers (§6.1.3.2), the capacity planning inputs (§6.1.3.5), the recovery procedure (§6.1.4.2) and the absence of failover (§6.1.4.4).
- Section 6.5 (Monitoring and Observability) — the applicability determination (§6.5.1), the recommended alert thresholds and probe definitions (§6.5.2.4, §6.5.3.1), the measured performance baselines (§6.5.3.2) and the six runbooks (§6.5.4.3), which §8.6 references instead of restating.

**Web sources (used only for the illustrative hosted cost estimates in §8.2.2; no repository behaviour rests on them).**

- [web] EC2 t3.micro price and specification, `https://ec2calc.cloud/instances/t3.micro` — $0.0104 per hour for 2 burstable vCPU and 1 GiB in us-east-1.
- [web] EC2 t4g.small us-east-1 price, `https://cloud-credits.org/prices/ec2/t4g-small/us-east-1` — $0.0168 per hour, about $12.26 per month.
- [web] Google Compute Engine e2-micro price and specification, `https://compute.info/vm/google-cloud/e2-micro` — $0.008376 per hour, about $6.11 per month in us-central1.
- [web] Google Compute Engine e2-small price, `https://onicost.com/en/cloud-prices/gcp/e2-small` — about $12.23 per month for 0.5 vCPU and 2 GiB.
- [web] Azure Standard_B1ls pricing, `https://azurehub.org/tools/vm-pricing/Standard_B1ls` — $0.0052 per hour, about $3.80 per month.
- [web] Azure Standard_B1s pricing, `https://www.azurespeed.com/AzureVmPricing/Standard_B1s` — $0.0104 per hour for 1 vCPU and 1 GB.
- [web] AWS Fargate pricing, `https://aws.amazon.com/fargate/pricing/` — $0.04048 per vCPU-hour plus $0.004445 per GB-hour, giving the $7.21 to $9.01 monthly figure for a 0.25 vCPU, 0.5 GB task.
- [web] Google Cloud Run pricing, `https://cloud.google.com/run/pricing` and `https://tools.finitizer.com/cloud-run-cost-calculator` — the $44.71 to $49.93 monthly figure for one always-on 1 vCPU, 512 MiB instance.
- [web] Azure Container Apps pricing, `https://azure.microsoft.com/en-us/pricing/details/container-apps` — consumption rates giving about $19.71 per month for a continuously active 0.25 vCPU, 0.5 GiB replica.
- [web] Amazon EKS pricing, `https://aws.amazon.com/eks/pricing` — $0.10 per cluster-hour, about $73 per month for the control plane.
- [web] Google Kubernetes Engine pricing, `https://cloud.google.com/kubernetes-engine/pricing` — $0.10 per cluster-hour offset by a single-cluster monthly credit, and Autopilot pod rates.
- [web] Azure Kubernetes Service pricing, `https://azure.microsoft.com/en-us/pricing/details/kubernetes-service/` — free control-plane tier with no uptime SLA, standard tier at $0.10 per cluster-hour.

**Verification evidence supporting statements in this section.**

- Install and artefact: an isolated copy of the four tracked files at `/tmp/infra-verify` (Node.js `v22.23.5`, npm `11.21.3`; the checkout left untouched) — `CI=true npm install --no-package-lock` reported "added 68 packages, and audited 69 packages", resolved `express@5.3.0`, reported "found 0 vulnerabilities", and left `package-lock.json` at sha256 `46f7913cb1848efd80561b7957eb6dcb9a182c190a31d3c81108fb2ca1454612`; `node_modules/` measured 4.6 MB; the run tree without it measured 2,540 bytes (`server.js` 537 bytes, `package.json` 308, `package-lock.json` 247, `README.md` 73).
- Failing paths: `npm ci` exits `1` with `EUSAGE` and "Missing: express@5.3.0 from lock file"; `npm test` prints `Error: no test specified` and exits `1`; `node .` exits `1` on the absent `index.js`; `npm start` runs `node server.js` through npm's implicit default and prints the readiness line.
- Startup and footprint: launch to readiness 82 ms with 41 bytes on stdout and 0 on stderr; `VmRSS` 63,592 kB, `VmHWM` 63,592 kB, `VmSize` 1,019,028 kB, 7 threads, 22 open descriptors, 0 child processes; after 700 sequential requests `VmRSS` 79,488 kB with threads, descriptors and stdout volume unchanged.
- Single instance and network boundary: a second launch exits `1` with a 626-byte stderr report containing `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` and an empty stdout; `ss -ltnp` showed exactly one socket owned by the process, `LISTEN 127.0.0.1:3000` with `Send-Q 511`, and no outbound socket; a connection to the host's own non-loopback address was refused (`curl` exit `7`); `PORT=4000 HOST=0.0.0.0 NODE_ENV=production node server.js` still printed and bound `127.0.0.1:3000`.
- Termination and restart: `SIGTERM` exits `143` with no output and releases the port; a relaunch answered its first `200` 100 ms after spawn.
- Exhaustive text sweep of `server.js`, `package.json`, `package-lock.json` and `README.md` for `deploy`, `docker`, `container`, `kube`, `k8s`, `helm`, `terraform`, `ansible`, `pulumi`, `cloudformation`, `aws`, `azure`, `gcp`, `google`, `region`, `zone`, `vpc`, `subnet`, `ingress`, `loadbalanc`, `nginx`, `haproxy`, `envoy`, `pm2`, `systemd`, `supervis`, `ci`, `pipeline`, `github`, `gitlab`, `jenkins`, `circle`, `action`, `workflow`, `artifact`, `registry`, `publish`, `release`, `rollback`, `backup`, `disaster`, `replica`, `scale`, `autoscal`, `monitor`, `prometheus`, `grafana`, `cloudwatch`, `datadog`, `sentry`, `newrelic`, `apm`, `log`, `health`, `probe`, `readiness`, `liveness`, `port`, `host`, `listen`, `env`, `secret`, `token`, `tls`, `ssl`, `cert` — five matches, all in `server.js` (lines 3, 4, 20, 22, 23), confirming that every mechanism recorded as absent in this section is absent from the code rather than merely undocumented.


# 9. Environment Setup & Validation

Environment setup and validation depend on the environment set used to run the project. This Technical Specification is derived from the codebase alone.

# 10. Appendices

## 10.1 Additional Technical Information

This appendix consolidates technical detail that the numbered sections establish in scattered form: the evidence conventions the document follows, the identifier families it cross-references by, the dependency source anchors behind the behaviours it reports, the recipe that reproduces every measurement, the points where the delivery documents and the measurements disagree, the external documents cited, and the package-manifest quirks any reader copying the branch inherits. Nothing below introduces a technology that the repository does not contain.

### 10.1.1 Evidence Conventions and Source Precedence

Three kinds of claim appear in this specification, and each admits one kind of source. A behaviour claim rests on a tracked file and inclusive line range (`server.js:8-12`). A measured claim rests on a command run against the tracked files in an isolated copy. An external claim names the document it came from. Where two sources disagree, both are reported and the code decides behaviour.

| Source | What it governs | Standing at HEAD `efe3107` |
|---|---|---|
| `server.js`, `package.json`, `package-lock.json`, `README.md` | Behaviour, install and launch | Authoritative; four files, 1,165 bytes in total (`git ls-files`; `wc -c`) |
| `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` | Delivery status, the two recorded divergences, the run recipe | Written against the delivered change; 82 lines — §1 status, §2 work completed, §3 open decisions, §4 divergences, §5 run instructions |
| `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` | Effort, cost and billed line counts | Written against the same delivery; 85 lines |
| `blitzy/documentation/Technical Specifications.md` | The earlier requirement baseline `v1.0.0` at `9a12e26` | Historical only: describes the 14-line `node:http` server that commits `296f9d0`, `59dcfa5` and `a36702e` replaced |
| `tech_spec.md` at the repository root | Nothing | Untracked (`?? tech_spec.md`), byte-identical to the tracked Technical Specifications file (md5 `e1fafbf5ce36fea3b9caecd30d732351`) |

Two rules follow. No behavioural statement rests on a delivery document alone, because both were written from the same branch and both carry the figures corrected in §10.1.5. And the tracked `Technical Specifications.md` cannot establish current behaviour: the Express migration invalidated its organising premise — a dependency-free 14-line server answering every path — and every `server.js:<line>` citation it makes, because the file grew from 14 to 24 lines and every line number moved.

```mermaid
flowchart TD
    Question["Question about the running system"] --> Kind{"What kind of claim is it?"}
    Kind -->|"Observable behaviour"| CodeSrc["server.js at HEAD efe3107<br/>plus a probe of the running process"]
    Kind -->|"Delivery status or run steps"| GuideSrc["Project Guide sections 3 to 5"]
    Kind -->|"Effort, cost, line counts"| ValueSrc["Value Report"]
    Kind -->|"Baseline v1.0.0 at 9a12e26"| OldSrc["Technical Specifications.md<br/>pre-Express, historical only"]
    CodeSrc --> Conflict{"Disagrees with a<br/>delivery document?"}
    Conflict -->|"Yes"| Both["Report both figures, cite both paths;<br/>the code decides behaviour"]
    Conflict -->|"No"| Cite["Cite file:line"]
    GuideSrc --> Cite
    ValueSrc --> Cite
    OldSrc --> Cite
```

### 10.1.2 Identifier Families

Every cross-reference in this document is a numbered identifier, and the families are fixed: a reader can tell from the prefix what kind of object is named. The table lists each family, the count in use, and the section that introduces it.

| Family | Meaning | Count | Introduced in |
|---|---|---|---|
| `F-001`…`F-006` | Features: the six published capabilities | 6 | §2.1 |
| `F-00X-RQ-00Y` | Functional requirement, one per acceptance criterion | 18 — 13 Must, 3 Should, 2 Could | §2.2 |
| `CMP-1`…`CMP-7` | Runtime and repository components | 7 | §5.2 |
| `AD-1`…`AD-7` | Architecture decision records | 7 | §5.3 |
| `C-001`…`C-010` | Constraints bounding any change | 10 | §2.4 |
| `A-001`…`A-006` | Assumptions carried by the requirements | 6 | §2.4 |
| `E-1`…`E-14` | Error classes, from a held port to an unreachable handler exception | 14 | §5.4 |
| `R-1`…`R-4` | Operator recovery procedures | 4 | §5.4, §6.1 |
| `D-1`…`D-10` | Decision points in the request flowcharts | 10 | §4.2 |
| `P-1`…`P-7`, `J-1`…`J-3`, `S-1`…`S-9` | Processes, journeys and project-authored steps | 7, 3, 9 | §4.1 |
| `ST-1`…`ST-10`, `CT-1`…`CT-9`, `BR-4`, `BR-6`, `BR-9` | State transitions, connection transitions and runtime-behaviour references | 10, 9, 3 | §6.1 |
| `B-1`…`B-5` | System boundaries | 5 | §5.1 |
| `Diagram 4.4.1-A` | Figure label: section path plus a per-section letter | Per sub-section | §4.4 |

### 10.1.3 Dependency Source Anchors

Several behaviours that the sections report as verified are produced inside the dependency, not by project code. The anchors below are `file:line` positions in the installed `express@5.3.0` tree. That tree is not tracked — it is absent from the checkout and regenerated by the documented install — so the anchors are recorded here to let a reader re-derive the behaviour from any install of the resolved version.

| Observable behaviour | Framework source anchor | Consequence in this system |
|---|---|---|
| `X-Powered-By: Express` on every reply | `node_modules/express/lib/application.js:161` | Present on both `200` routes and on the `404`; no project statement sets or disables it |
| `HEAD`, `OPTIONS`, case and trailing-slash variants answer `200` | `node_modules/express/lib/application.js:66-74`; `node_modules/router/lib/route.js:91-93`; `node_modules/router/index.js:178-180` | Non-strict case-insensitive matching, `HEAD` appended to a registered `GET`, `OPTIONS` generated with `Allow: GET, HEAD` (constraint `C-009`) |
| Readiness hangs off the `listening` event, not a listen callback | `node_modules/express/lib/application.js:597-606` | `app.listen` wraps a trailing callback with `once` and also registers it on the server's `error` event, so it would print on a failed bind; commit `a36702e` attaches the line to `server.once('listening', …)` (`server.js:22-24`) instead |
| `404` body `Cannot GET <path>` with its security headers | `node_modules/express/lib/application.js:152-154`; `node_modules/finalhandler/index.js:107`, `:267-268` | HTML body of 138 bytes plus the path length, `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff` |
| Framework defaults applied at application creation | `node_modules/express/lib/application.js:89-100` | `x-powered-by` enabled, `etag` weak, `env` from `process.env.NODE_ENV` or `development`, query parser `simple`, subdomain offset 2, trust proxy `false` |
| Boot and routing diagnostics | `debug` namespaces `express:application`, `router`, `finalhandler` | Inert unless `DEBUG` is set in the launching environment; `DEBUG='express:*'` writes 13 lines to stderr at boot, `DEBUG=router,finalhandler` one line per request |

Two framework capabilities ship inside the dependency and are never exercised: `etag` (1.8.1) and `fresh` (2.0.0) are reached by body-sending helpers, and both handlers close the reply with `res.end` (`server.js:11`, `server.js:17`), which is why no reply carries `ETag`, `Cache-Control` or `Last-Modified`. For the same reason `body-parser`, `serve-static`, `cookie`, `cookie-signature`, `qs` and `proxy-addr` are installed but never invoked: no middleware is mounted, since `server.js` contains no `app.use`.

### 10.1.4 Verification Environment and Reproduction Recipe

Every measurement in this specification was taken on one host and in isolated copies of the tracked files, never in the checkout itself. The table is the complete recipe: each row is a command a reader can repeat and the outcome recorded for it.

| Step | Command | Measured outcome |
|---|---|---|
| Toolchain | `node --version`; `npm --version`; `git --version` | `v22.23.5`; `11.21.3`; `2.43.0` |
| Install | `CI=true npm install --no-package-lock` | Exit 0; 68 packages installed, `express@5.3.0` resolved, `audit` reports 0 vulnerabilities; `package-lock.json` unchanged, sha256 `46f7913c…14612`; under one second |
| Install through the lockfile | `npm ci` | Exit 1, `npm error code EUSAGE`, `Missing: express@5.3.0 from lock file` — the unusable path (constraint `C-003`) |
| Syntax gate | `node --check server.js` | Exit 0 — the only automated check available (`C-004`) |
| Test script | `npm test` | Prints `Error: no test specified`, exits 1 by design |
| Launch | `node server.js`, or `npm start` via npm's implicit default | 41-byte readiness line on stdout, stderr empty |
| Probe | `curl -sS -i http://127.0.0.1:3000/` and `…/good-evening` | `200`, `Content-Type: text/plain`, `Content-Length` 14 and 13, `X-Powered-By: Express` |
| Bind collision | A second `node server.js` while the first holds the port | Exit 1; `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` on stderr; no readiness line |
| Collision-free run | `unshare -rn bash -c 'ip link set lo up; node server.js & …'` | Private loopback interface, so the literal port cannot collide (Project Guide §5) |
| Diagram render | `mmdc --version`, then each `mermaid` source rendered to SVG | Mermaid CLI `12.2.0`; the flowcharts in §4.4, §6 and §8 and in §10.1.1 use that notation |

Two hygiene rules governed the measurements. Nothing was written into the tracked tree: `node_modules/` was installed outside it, and `git status --porcelain` returned only `?? tech_spec.md` after every probe. And no probe wrote a file, opened an outbound connection or left a listener behind: the port was released by terminating the process that held it.

### 10.1.5 Discrepancies Between Delivery Documents and Measurement

Four figures in the delivery documents differ from the measurement taken during this review. Each is reported on both sides, since neither source is wrong about what it saw.

| Item | Delivery document records | Measured or observed | Treatment here |
|---|---|---|---|
| Packages installed | `65 packages` for the documented install (Project Guide §5) | 68 packages installed and 69 audited, with the same resolved `express@5.3.0` | Both figures quoted wherever the install is described; the installed count is reported as measured |
| Node.js version | `v22.24.0` (Project Guide §5) | `v22.23.5` on the host that produced every measurement in this document | Both stated; the difference is a patch level and both satisfy the `>= 18` floor |
| Delivered revision | `a36702eb` as the delivered revision (Value Report) | HEAD is `efe3107`, the merge of pull request #1 whose second parent is `8cd0011` | The three change commits beneath the merge are those the report bills |
| Lines after the readiness change | The listen change was expected to take `server.js` "from 14 to 22 lines" (Project Guide §4) | 24 lines delivered (`server.js:1-24`) | The extra two lines are the `server.once('listening')` block that the same section records as a divergence |

### 10.1.6 External References and Release Data

| Document or data set | Identifier | Bearing on this system |
|---|---|---|
| HTTP Semantics | RFC 9110, STD 97 (June 2022) | Status codes and method semantics for the two routes, `HEAD` and the generated `OPTIONS` reply |
| HTTP Caching | RFC 9111, STD 98 (June 2022) | No cache header is emitted and no freshness check runs; `etag` and `fresh` are installed but unreached |
| HTTP/1.1 | RFC 9112, STD 99 (June 2022; updated by RFC 9931, March 2026) | Framing: derived `Content-Length`, keep-alive, and the `400`, `431` and `408` rejections the parser issues |
| Node.js 22 "Jod" lifecycle | Released 24 April 2024; Active LTS 29 October 2024; Maintenance LTS 21 October 2025; end of life 30 April 2027 | The support status of the runtime the measurements were taken on, which was in Maintenance LTS during the review |
| Node.js 18 and 20 lifecycle | Node.js 18 end of life 30 April 2025; Node.js 20 end of life 30 April 2026 | Both sit inside the `>= 18` floor that `express@5.3.0` declares and `package.json` does not narrow |
| Express 5 release line | `5.0.0` published 10 September 2024; `5.3.0` published 9 October 2026; dist-tags `latest` `5.3.0`, `latest-4` `4.22.3` | The caret range `^5.0.0` resolves to whatever `latest` is at install time, which is why the lockfile state matters (constraint `C-003`) |
| Express version support | v5.x listed as ongoing, with no published end-of-life date | No upper bound on where `^5.0.0` resolves, and no version the project declares unsupported |

The repository cites no RFC, standard or vendor document anywhere. HTTP conformance is inherited from the Node.js HTTP parser and Express's router, so the references above describe behaviour the project receives rather than behaviour it implements.

### 10.1.7 Repository Hygiene and Package Manifest Quirks

These facts are each recorded in a numbered section; they are collected here because anyone cloning the branch meets all of them before a request is served.

| Fact | Detail | Evidence |
|---|---|---|
| The lockfile records no dependency | `lockfileVersion` 3 with a root entry only, so `npm ci` fails with `EUSAGE` and a plain `npm install` would rewrite the tracked file | `package-lock.json:1-13` |
| The checkout has no `node_modules/` | `npm ls --depth=0` reports `UNMET DEPENDENCY express@^5.0.0` with `ELSPROBLEMS`; `node server.js` fails with `Cannot find module 'express'` until the install runs | Verified |
| `main` names a file that does not exist | `"main": "index.js"` (`package.json:5`); `node .` exits 1 with `MODULE_NOT_FOUND` | Verified |
| No start script | `scripts` holds only `test`; `npm start` works because npm falls back to `node server.js` | `package.json:6-8` |
| No `engines` field | The only runtime floor is Express's own `>= 18`, so an unsupported Node.js fails inside the dependency rather than at install | `package.json:1-14` |
| No `type` field | `.js` resolves as CommonJS, matching the `require('express')` in `server.js:1` | `package.json:1-14` |
| No `.gitignore`, no `LICENSE` file | The licence is declared only as `MIT` in `package.json:10`; the instantiated `node_modules/` is untracked by convention rather than by rule | `git ls-files` |
| No tag, release or changelog | `git tag` returns nothing; promotion is a branch merge | Git history |
| A divergent `main` branch | `main` at `edfc6e8` carries the pre-Express `server.js` plus a nine-line CommonJS `userService.js` exporting `getUser(id)`; neither is present on this branch | `git branch -vv` |
| Governance directive | `README.md:2` states the purpose and the instruction "Do not touch!", which makes every change an owner decision (constraint `C-001`) | `README.md:1-2` |


## 10.2 Glossary

Each term below is defined as this document uses it. Where a term is an identifier, a tool name or a runtime error code, the definition also names the section that establishes it, so the glossary serves as an index as well as a vocabulary.

### 10.2.1 Evidence, Document and Governance Terms

| Term | Definition as used in this document | Section |
|---|---|---|
| As built | A property of the tracked files at HEAD `efe3107`, evidenced by a cited file and line; the contrast is with a proposal or a recommendation | §3.1, §8.1 |
| Verified | Established by running `server.js` and observing the result, rather than read from source; every measured figure in this document carries it | §6.5, §8.1 |
| Evidence citation | The `file:line` or inclusive `file:line-line` form that ties a claim to its source, for example `server.js:8-12`; `§` marks a cross-reference to another section of this document | Throughout |
| Requirement baseline | The features `F-001`…`F-006`, 18 requirements, six assumptions and ten constraints recorded in §2, bound to the code at HEAD `efe3107` | §2.2, §2.4 |
| Constraint | A `C-0NN` statement limiting what a change may do, such as `C-002`, the immovable host and port literals | §2.4 |
| Assumption | An `A-00N` statement the requirements rely on without proving it, such as `A-002`, that the consuming harness shares the host | §3.3 |
| Negative requirement | A requirement satisfied by a declared absence, such as `npm test` exiting 1 by design or the absence of any container definition | §2.2, §3.6 |
| Delivery documentation | The three generated Markdown files under `blitzy/documentation/` — Project Guide, Value Report and an earlier Technical Specifications file; they record status, effort and an earlier baseline, and none is evidence of current behaviour | §1.1, §10.1.1 |
| Predecessor revision | Commit `9a12e26`, the initial upload: a 14-line `server.js` on Node's built-in `http` module answering every path with the same reply | §1.2, §8.1.2.3 |
| Governance directive | `README.md:2` — "test project for backprop integration. Do not touch!" — which makes every change an owner decision (constraint `C-001`) | §1.1, §8.1.2.5 |
| Fixture | The project's role: an unmodified subject that an external integration exercises in order to verify itself | §1.1 |
| Backprop integration | The integration named only in `README.md:2`; it is driven entirely from outside the repository, which holds no client code, schedule or protocol definition | §1.1, §1.3 |

### 10.2.2 Architecture and Runtime Terms

| Term | Definition as used in this document | Section |
|---|---|---|
| Single-process Express service | The architecture: one CommonJS module, one Express application, one listener, no exports (decision `AD-1`) | §5.1, §5.3 |
| Component | One of the seven parts `CMP-1`…`CMP-7`: HTTP listener, application and router, route handlers, default rejection handler, readiness notifier, package bootstrap surface and delivery documentation | §5.2 |
| Loopback interface | The host-local interface at `127.0.0.1`; traffic on it never leaves the host, and a connection to the host's own routable address is refused (`curl` exit 7) | §8.1.1.2, §6.4 |
| Module-scope constant | A `const` binding created when the module is evaluated — `hostname` (`server.js:3`), `port` (`server.js:4`), `app` (`server.js:6`) and `server` (`server.js:20`); the only resident state, and the reason no configuration surface exists (`C-002`) | §3.5, §8.1.2.2 |
| Router | The Express route table holding the two `app.get` registrations; it matches case-insensitively and tolerates a trailing slash because no routing setting changes the defaults | §3.2, §5.2 |
| Default rejection handler | The framework's `finalhandler`, which answers any unmatched method or path with the `404` page (decision `AD-3`) | §3.2, §5.2 |
| Readiness line | The single stdout line `Server running at http://127.0.0.1:3000/`, 41 bytes including its newline, written once per process lifetime | §5.4, §8.1.1.3 |
| Bind-gated readiness | Feature `F-005`: the line is emitted from `server.once('listening', …)` and therefore appears only after the listener holds the port; a failed bind prints nothing | §2.2, §5.2 |
| Unhandled `error` event | An `error` emitted on the server with no listener registered, which Node.js treats as fatal; `server.js` registers none, which is why `EADDRINUSE` ends the process | §5.4, §6.5 |
| Fail fast | The error posture: no retry, backoff, fallback port or degraded mode, so recovery belongs to an operator outside the repository | §5.4, §6.1 |
| Accept backlog | The kernel queue behind the listener, 511 entries as measured; the only buffering in the system | §6.1, §8.1.1.3 |
| Port exclusivity | The consequence of a fixed port literal: at most one instance per host, so a second launch exits 1 and a test suite spanning files is serialised | §6.1, §6.6 |
| Graceful shutdown | Draining in-flight work on a signal before exiting; absent here, since no signal handler is installed and no drain occurs | §5.4, §8.1.2.5 |
| Probe | A request issued from outside the process to establish liveness, readiness or contract conformance | §6.5 |
| Spawn-and-probe | The only verification pattern the system supports: start `server.js`, await the readiness line, assert the reply, terminate the process | §6.6 |
| Keep-alive connection | An HTTP/1.1 connection reused across requests; Express advertises `Keep-Alive: timeout=5` and the runtime closes an idle socket about a second later | §4.2, §6.1 |
| Transport budget | A timeout the runtime enforces and the project inherits unmodified: the header budget, the keep-alive idle budget and the whole-request budget | §4.2 |
| Event loop | The single-threaded dispatch loop; both handlers reply with three synchronous writes that close the response in the same tick | §5.4, §6.1 |

### 10.2.3 HTTP and Transport Terms

| Term | Definition as used in this document | Section |
|---|---|---|
| `Content-Type: text/plain` | The content type both routes declare, set as a literal with no charset parameter (`server.js:10`, `server.js:16`) | §3.2 |
| Derived `Content-Length` | The value the runtime computes from the single body write — 14 on `/`, 13 on `/good-evening` — never set by a handler and absent from a `HEAD` reply | §3.2, §6.6 |
| `X-Powered-By: Express` | The framework header present on every reply, including the `404`; no project statement sets or disables it | §5.4, §10.1.3 |
| `Allow: GET, HEAD` | The header the router generates on an `OPTIONS` request, beside a 9-byte body | §6.3 |
| Default `404` page | The framework's HTML body containing `Cannot GET <path>`, 138 bytes plus the length of the requested path, sent with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` | §3.2, §5.4 |
| `400`, `408`, `431` | The parser's own rejections — malformed request line, a stalled request after about 88.6 s, and a header block of roughly 20 KB — answered before any handler runs | §5.4, §6.5 |
| `2xx`, `4xx`, `5xx` | HTTP status classes; project code authors only `200`, and no `5xx` can originate in project code (error class `E-14`) | §5.4 |
| `HEAD` semantics | Status and headers with no body and no `Content-Length`, so a length assertion must branch on the method | §6.6 |
| Method matching | Only `GET` is registered; `POST`, `PUT`, `DELETE`, `PATCH` and `CONNECT` reach the `404`, while `HEAD` and `OPTIONS` are answered `200` by the router | §2.2, §6.3 |
| Case and trailing-slash tolerance | Non-strict, case-insensitive matching, so `/GOOD-EVENING` and `/good-evening/` answer `200` (constraint `C-009`) | §2.4, §6.6 |
| Query string discarded | Neither handler reads `req`, so `/` and `/?q=1` return identical bytes | §6.3 |
| Framing rejection | A `400` or `431` reply carrying `Connection: close`, produced by the runtime with no project code involved | §5.4 |

### 10.2.4 Dependency, Install and Diagnostics Terms

| Term | Definition as used in this document | Section |
|---|---|---|
| Caret range | `^5.0.0` in `package.json:12`, admitting any 5.x at or above 5.0.0 and resolving `express@5.3.0` at the time of verification | §3.3 |
| `lockfileVersion` 3 | The npm 7+ lockfile format; the tracked lockfile holds a root entry only and therefore records no dependency | §3.3, §8.1.2.1 |
| `CI=true npm install --no-package-lock` | The documented install path (constraint `C-003`); it resolves 68 packages and leaves the tracked `package-lock.json` byte-identical | §3.6, §8.1.2.1 |
| `EUSAGE` | npm's error when manifest and lockfile disagree; the reason `npm ci` fails (error class `E-13`) | §3.6, §8.1.2.1 |
| `UNMET DEPENDENCY`, `ELSPROBLEMS` | The `npm ls` diagnostics of a checkout with no `node_modules/` installed | §3.3 |
| `MODULE_NOT_FOUND` | The runtime error when `require('express')` resolves nothing (error class `E-2`), and when `node .` follows `"main": "index.js"` to a file that does not exist | §3.1, §3.6 |
| `EADDRINUSE` | The operating-system error when port 3000 is already bound; it surfaces as an unhandled `error` event and ends the process with exit status 1 (error class `E-1`) | §2.4, §6.5 |
| `ECONNREFUSED` | What a caller sees while the process is down — `curl` exit 7, no HTTP status — which is the only availability signal an external monitor can key on (error class `E-12`) | §6.5 |
| Transitive dependency | One of the packages installed beneath the single declared dependency; 68 packages in total, resolving `express@5.3.0` | §3.3 |
| `engines` | The manifest field declaring a runtime floor; `express@5.3.0` declares `node >= 18` and `package.json` declares none | §3.1, §3.3 |
| Installed but inert dependency | A package present in the tree that project code never reaches — `body-parser`, `serve-static`, `cookie`, `cookie-signature`, `qs`, `proxy-addr`, `etag`, `fresh` — because no middleware is mounted and replies end with `res.end` | §3.3, §10.1.3 |
| `DEBUG` namespace | The framework's diagnostic switch; inert unless set in the launching environment, and when set it writes to stderr only | §6.5 |
| `NODE_ENV` | Read by Express to choose its `env` setting; both routes return identical bytes under `production` | §8.1.2.2 |
| `VmRSS` | Resident set size from `/proc/<pid>/status`: 63,592 kB at idle, 79,488 kB after 700 sequential requests, with thread and descriptor counts unchanged | §8.1.1.3 |
| Latency percentile | The p50 and p95 of a request sample; measured at 0.15 ms and 0.60 ms on `/` over 300 requests | §6.5, §8.1.1.2 |
| Isolated copy | A temporary copy of the tracked files outside the checkout, in which every measurement in this document was taken so the repository stayed untouched | §8.1.1.3 |
| Raw socket probe | A hand-written request used to reach the parser-level paths (`400`, `431`, `408`) that no ordinary client produces | §6.5 |

### 10.2.5 Roles and Named Artefacts

| Term | Definition as used in this document | Section |
|---|---|---|
| Operator | The party that launches, supervises and restarts the process and reads its stdout, stderr and exit status | §5.4, §6.5 |
| Consuming harness | The external client that starts or reaches the process and asserts the response contract; assumption `A-002` places it on the same host or in a shared network namespace | §6.6, §8.1.1.1 |
| Owner | The party entitled to change the branch, since `README.md:2` forbids modification (constraint `C-001`) | §1.1, §8.1.2.5 |
| Published address | One of the two registered paths, `/` (feature `F-001`) and `/good-evening` (feature `F-002`) | §2.1 |
| Delivery identifier | The UUID suffix `ad00fac4-b765-43f0-afa7-58f8f5e9d478` shared by the Project Guide and Value Report filenames, naming one delivery | §1.1, §10.1.1 |
| `userService.js` | A nine-line CommonJS module on the divergent `main` branch at `edfc6e8` exporting `getUser(id)`; absent from this branch and unreferenced by `server.js` | §3.1, §6.1 |
| Change commits | `296f9d0` (declare `express`), `59dcfa5` (serve `/good-evening`) and `a36702e` (gate readiness on a successful bind), merged by `efe3107` | §1.1 |


## 10.3 Acronyms

The table expands every acronym and abbreviation this document uses, in the sense it uses it. Where the acronym names a technology the repository does not contain, the third column says so and points at the section that records the search; where it names something in use, the column gives the object it identifies. The identifier prefixes `F-`, `CMP-`, `AD-`, `C-`, `A-`, `E-`, `R-`, `D-`, `P-`, `J-`, `S-`, `ST-`, `CT-`, `BR-` and `B-` are abbreviation families rather than acronyms and are catalogued in §10.1.2.

| Acronym | Expansion | Use in this document |
|---|---|---|
| ADR | Architecture Decision Record | The seven decisions `AD-1`…`AD-7` recorded in §5.3 |
| APM | Application Performance Monitoring | Surveyed and absent: no agent, exporter or vendor SDK (§6.5) |
| API | Application Programming Interface | The two published HTTP routes are the whole of the interface (§6.3) |
| CI/CD | Continuous Integration / Continuous Delivery | Absent: no pipeline definition is tracked (§3.6, §8.5) |
| CLI | Command-Line Interface | The npm client and the `mmdc` Mermaid renderer, the two command-line tools the document invokes (§8.1, §10.1.4) |
| CORS | Cross-Origin Resource Sharing | Surveyed and absent: no cross-origin header is set or requested (§6.3) |
| CPU | Central Processing Unit | Sizing guidance: one shared vCPU is ample (§8.1.1.3) |
| CSP | Content-Security-Policy | The header `default-src 'none'` sent on the default `404` page (§3.2) |
| CSRF | Cross-Site Request Forgery | Surveyed and absent: no cookie, session or state-changing route exists (§6.4) |
| DNS | Domain Name System | No name resolves to the service; the bind is a loopback literal (§8.1.1.2) |
| EOL | End of Life | Node.js release dates: 18 on 30 April 2025, 20 on 30 April 2026, 22 on 30 April 2027 (§3.1) |
| ERD | Entity-Relationship Diagram | Not applicable: the system has no database and no entity model (§6.2) |
| HSTS | HTTP Strict Transport Security | Surveyed and absent: the service is plain HTTP with no TLS listener (§6.4) |
| HTTP | Hypertext Transfer Protocol | The only protocol the service speaks; conformance is inherited from the Node.js parser and Express's router (§3.2) |
| HTTPS | HTTP Secure | Absent: `openssl s_client` against the port reports no peer certificate (§6.4) |
| IaC | Infrastructure as Code | Absent: no provisioning, configuration-management or orchestration definition is tracked (§8.1.2.1) |
| IETF | Internet Engineering Task Force | The body publishing the HTTP standards cited in §10.1.6 |
| IP | Internet Protocol | Address family of the loopback literal `127.0.0.1` (§3.4) |
| JSON | JavaScript Object Notation | Format of `package.json` and `package-lock.json`; no reply is JSON (§3.1) |
| JWT | JSON Web Token | Surveyed and absent: no token of any kind is issued, read or verified (§6.4) |
| KPI | Key Performance Indicator | Recorded as absent: no performance or availability target exists (constraint `C-010`) |
| LF | Line Feed | The trailing `\n` in both body literals, which makes them 14 and 13 bytes (§2.2) |
| LTS | Long-Term Support | Node.js 22 "Jod" was in Maintenance LTS during the review (§3.1) |
| MFA | Multi-Factor Authentication | Surveyed and absent: no identity, principal or credential exists (§6.4) |
| MIT | Massachusetts Institute of Technology | The licence identifier declared in `package.json:10`; no `LICENSE` file is tracked (§10.1.7) |
| npm | Node Package Manager | The package manager shipped with Node.js; the only install path the document uses (§3.3) |
| OAuth | Open Authorization | Surveyed and absent: no authorization server or grant flow exists (§6.4) |
| OS | Operating System | The source of the `EADDRINUSE` error, the accept queue and the process metrics (§6.5) |
| PII | Personally Identifiable Information | None exists: both replies are string literals and `req` is never read (§6.4, §8.1.1.4) |
| POSIX | Portable Operating System Interface | The signal semantics a terminator relies on: `SIGTERM` exits 143, `SIGINT` exits 130 (§6.5) |
| PR | Pull Request | Pull request #1, merged as `efe3107`, which carries the three change commits (§1.1) |
| QA | Quality Assurance | The branch name `abk-8313-qa` and the remote `ABK-8313-QA-Repository` (§1.1) |
| RBAC | Role-Based Access Control | Surveyed and absent: no role, permission or policy construct exists (§6.4) |
| RFC | Request for Comments | The IETF document series cited in §10.1.6: 9110, 9111, 9112, 9931 |
| RPO | Recovery Point Objective | Not applicable: nothing is persisted, so no recovery point exists (§8.1.2.4) |
| RQ | Requirement | The suffix in `F-00X-RQ-00Y` requirement identifiers (§2.2) |
| RSS | Resident Set Size | The measure reported as `VmRSS`: 63,592 kB idle, 79,488 kB after 700 requests (§8.1.1.3) |
| RTO | Recovery Time Objective | Not recorded; in practice the operator's reaction time plus a 100 ms relaunch (§8.1.2.4) |
| SAML | Security Assertion Markup Language | Surveyed and absent: no federation or assertion is configured (§6.4) |
| SDK | Software Development Kit | Surveyed and absent: no cloud or vendor SDK is a dependency (§3.4) |
| SHA | Secure Hash Algorithm | The `sha256` fingerprint used to show the lockfile is unchanged by the documented install (§10.1.4) |
| SLA | Service Level Agreement | Recorded as absent: no commitment exists (constraint `C-010`) |
| SLI | Service Level Indicator | Recorded as absent: latency and error rate are measured but not tracked (§6.5) |
| SLO | Service Level Objective | Recorded as absent: no objective is set for either route (§6.5) |
| SSH | Secure Shell | The host's unrelated listener, listed only to show the service's own socket set is loopback-only (§8.1.1.3) |
| STD | IETF Standard document series | The numbers of the three HTTP standards: STD 97, STD 98 and STD 99 (§10.1.6) |
| SVG | Scalable Vector Graphics | The render target used to validate every Mermaid diagram source (§10.1.4) |
| TCP | Transmission Control Protocol | The transport under HTTP: one listening socket, backlog 511, loopback only (§8.1.1.3) |
| TLS | Transport Layer Security | Absent: plain HTTP on loopback, no certificate, no handshake (§6.4) |
| TOML | Tom's Obvious Minimal Language | Surveyed and absent: no `.toml` manifest is tracked (§3.1) |
| UI | User Interface | Absent: the only HTML the process emits is the framework's `404` page (§7.1) |
| URI | Uniform Resource Identifier | The requested target in parsing terms, reflected into the `404` body in escaped form (§6.4) |
| URL | Uniform Resource Locator | The two route paths and the readiness line's `http://127.0.0.1:3000/` (§3.2) |
| UUID | Universally Unique Identifier | The delivery identifier `ad00fac4-b765-43f0-afa7-58f8f5e9d478` in two filenames (§10.2.5) |
| XML | eXtensible Markup Language | The `JUnit XML` report format a `node --test` runner can emit; no test suite exists (§6.6) |
| XSS | Cross-Site Scripting | Surveyed and absent: no HTML, script or user input is served or rendered (§6.4) |
| YAML | YAML Ain't Markup Language | Surveyed and absent: no `.yml` or `.yaml` file — pipeline, compose or manifest — is tracked (§3.6) |


## 10.4 References

The appendix consolidates evidence already cited in the numbered sections; the entries below are the files, folders, version-control facts, measurements and external documents it rests on.

**Repository files**

- `server.js` — the 24-line entry point: `express` import (line 1), `hostname` and `port` literals (lines 3-4), the two `app.get` registrations (lines 8-12 and 14-18), `app.listen` (line 20), the bind-gated readiness line (lines 22-24); 537 bytes
- `package.json` — manifest: `hello_world` 1.0.0, MIT, author `hxu`, `main` pointing at an absent `index.js`, the placeholder `test` script, and `express ^5.0.0` as the only dependency; 308 bytes
- `package-lock.json` — `lockfileVersion` 3 with a root entry only, no `express` node; sha256 `46f7913cb1848efd80561b7957eb6dcb9a182c190a31d3c81108fb2ca1454612`; 247 bytes
- `README.md` — the project name and the "Do not touch!" directive that becomes constraint `C-001`; 73 bytes
- `tech_spec.md` — untracked file at the repository root, byte-identical to the tracked Technical Specifications file (md5 `e1fafbf5ce36fea3b9caecd30d732351`); recorded only to show it is not part of the delivered baseline

**Delivery documents**

- `blitzy/documentation/` — the folder holding the three generated Markdown files
- `blitzy/documentation/Project Guide - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — 82 lines: §1 status (3 of 3 requirements, 96.6%), §3 the four open decisions, §4 the two recorded divergences, §5 the run recipe and the 65-package figure
- `blitzy/documentation/Value Report - ad00fac4-b765-43f0-afa7-58f8f5e9d478.md` — 85 lines: 14 engineer-hours, $1,400 at $100 per hour, 1.8 working days, 14 billed lines across two files, 9 reviews, 8 test runs, 1 issue
- `blitzy/documentation/Technical Specifications.md` — 7,048 lines written against baseline `v1.0.0` at `9a12e26`; historical only, since every `server.js:<line>` citation and its dependency-free premise predate the Express change

**Version-control evidence**

- `git ls-files` — the seven tracked paths: four code and configuration files plus the three delivery documents
- `git log --oneline` — nine commits across all refs: `9a12e26`, `296f9d0`, `59dcfa5`, `a36702e`, `4bbe4a1`, `dc66697`, `8cd0011`, `efe3107`, and `edfc6e8` on `main`
- `git branch -vv`, `git tag`, `git remote -v` — branches `abk-8313-qa` (HEAD `efe3107`) and `main` (`edfc6e8`), zero tags, remote `https://github.com/Sandeep01Kumar/ABK-8313-QA-Repository.git`
- `git status --porcelain` — the sole untracked path, `?? tech_spec.md`
- `git show 9a12e26:server.js` — the predecessor 14-line `node:http` server that establishes the before-state of the delivery

**Installed dependency tree (not tracked)**

- `node_modules/express/lib/application.js` — framework defaults (lines 89-100), router construction (66-74), `X-Powered-By` (161), route registration (471-482), default rejection via `finalhandler` (152-154) and the `app.listen` callback wrapping (597-606)
- `node_modules/router/lib/route.js`, `node_modules/router/index.js` — automatic `HEAD` registration beside `GET` and the generated `OPTIONS` responder that sets `Allow: GET, HEAD`
- `node_modules/finalhandler/index.js` — the default `404` body and its `Content-Security-Policy` and `X-Content-Type-Options` headers

**Verification evidence**

- Toolchain on the verification host: Node.js `v22.23.5`, npm `11.21.3`, Git `2.43.0`, Mermaid CLI `12.2.0`
- Install and gate outcomes: `CI=true npm install --no-package-lock` resolves 68 packages and leaves the lockfile byte-identical; `npm ci` fails `EUSAGE`; `node --check server.js` exits 0; `npm test` exits 1
- Runtime outcomes: the 41-byte readiness line, both routes at `200` with `Content-Length` 14 and 13, the `404` page, the `EADDRINUSE` exit on a second instance, and the signal exits 143 and 130
- Resource and timing measurements: `VmRSS` 63,592 kB idle and 79,488 kB after 700 requests, 22 descriptors, 7 threads, backlog 511, median 0.15 ms and p95 0.60 ms on `/`

**Cross-referenced sections of this specification**

- §1.1, §1.3 — project identity, stakeholders, the delivery documents and the `ad00fac4-…` identifier
- §2.1, §2.2, §2.4 — features `F-001`…`F-006`, the 18 requirements, constraints `C-001`…`C-010` and assumptions `A-001`…`A-006`
- §3.1 – §3.6 — language, framework, dependencies, third-party services, storage and the development and deployment position
- §4.1, §4.2, §4.4 — processes `P-1`…`P-7`, journeys, steps, decision points `D-1`…`D-10` and the diagram labelling convention
- §5.1 – §5.4 — components `CMP-1`…`CMP-7`, boundaries `B-1`…`B-5`, decisions `AD-1`…`AD-7`, error classes `E-1`…`E-14` and recovery `R-1`…`R-4`
- §6.1 – §6.6 — core services, database applicability, integration, security, monitoring and testing strategy
- §7.1 — "No User Interface Required"
- §8.1, §8.5 — deployment environment, sizing, environment management and the CI/CD position

**External sources**

- RFC 9110, HTTP Semantics (STD 97, June 2022); RFC 9111, HTTP Caching (STD 98, June 2022); RFC 9112, HTTP/1.1 (STD 99, June 2022, updated by RFC 9931, March 2026) — the status, caching and framing semantics the service inherits
- Node.js release schedule — Node.js 22 "Jod" dates (released 24 April 2024, Active LTS 29 October 2024, Maintenance LTS 21 October 2025, end of life 30 April 2027) and the end-of-life dates of Node.js 18 and 20
- npm registry and Express release history — Express `5.0.0` published 10 September 2024, `5.3.0` published 9 October 2026, dist-tags `latest` `5.3.0` and `latest-4` `4.22.3`, and the absence of a published end-of-life date for v5.x
- `express@5.3.0` package manifest — `engines` `node >= 18`, MIT licence, and the direct dependency list that resolves to 68 installed packages


