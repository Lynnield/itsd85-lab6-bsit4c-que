# ITSD 85 Lab 6: Automated CI/CD Pipeline

**Student** Lynnield C. Que · **Section** BSIT 4C · **Instructor** Unspecified

## What this project does

This Express app identifies the running commit on `/` and `/health`. Try `/api/add?a=2&b=3` to get a JSON result of 5. The initial app and workflow follow the ITSD 85 lab handout. Codex assisted with implementation, provisioning, experiment execution, evidence and writing.

## Pipeline diagram

![From a feature branch to a verified container on the Ubuntu VM](docs/pipeline.png)

## How to run locally

Install Node.js 24 and run the following commands in the repository root.

```sh
npm ci
npm run lint
npm test
npm start
```

Open http://localhost:3000/ and http://localhost:3000/health. The local version defaults to `dev`. Stop the server with Ctrl+C.

## How the deployment works

[GitHub Actions](.github/workflows/ci-cd.yml) runs lint and tests on pull requests into main and on pushes to main. The active protect-main ruleset requires the test check and a PR, with zero reviews for solo work. Manual dispatch and PRs do not deploy.

A successful push check unlocks the deploy job on the Linux runner labeled `deploy`. Docker Compose tags the image with the commit SHA and publishes port 3000 as 8080. The job waits for the revision in the health response. The production concurrency group serializes deployments.

### Live demonstration

1. Start the VirtualBox guest `ITSD85-Lab6` and confirm that `itsd85-deploy` is online and idle. Open http://127.0.0.1:8080/ in a browser.
2. Prepare a feature PR that changes the end of the homepage heading while retaining the lab title. Show the green PR check and skipped deployment.
3. Merge and watch [Actions](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/actions). Refresh the homepage and compare the version with the merge SHA. No server command is needed. Queue delays can exceed two minutes.
4. Power down the guest after the demonstration. Review external workflow changes before approving runs on a public repository.

### Recovery

On the VM, in the runner checkout, list available images with `docker image ls itsd85-app`. Set `APP_VERSION` to a previously verified full SHA and run `docker compose -p itsd85 up -d --no-build`. Check the version at `/health`. Follow with a revert PR to restore the intended Git state.

## Results

The [measurement file](docs/measurements.csv) records UTC merge and successful health-step completion times, including queue delays and retries. Five merges averaged **90.2 seconds**, ranging from 40 to 190 seconds.

| Change | PR | Deployed commit and run | Elapsed |
|---|---|---|---:|
| A: greeting | [#1](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/pull/1) | [d02596c](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/actions/runs/49202852299) | 41 s |
| C: wrong title | [#3](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/pull/3) | [39c729d](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/actions/runs/49203085492) | 48 s |
| C: revert | [#4](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/pull/4) | [dbd7713](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/actions/runs/49203312883) | 190 s |
| Homepage test | [#5](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/pull/5) | [bcc7385](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/actions/runs/49203776407) | 132 s |
| Addition test | [#6](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/pull/6) | [c28d311](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/actions/runs/49204137426) | 40 s |

[PR #2](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/pull/2) returned −1 instead of 5. The failed test blocked the merge and the deployed version stayed at `d02596c`. The heading error in PR #3 escaped the original suite. Reusing the prior image took 12.86 seconds including SSH and host verification. PR #4 restored the source. Its deployment included a runner service restart. PR #5 required a retry after Docker timed out during container replacement.

## Screenshots

The [evidence folder](docs/screenshots/) contains browser captures and command/API output. The signed-out view hides job logs and runner settings, so captures 4 and 6 use GitHub API evidence. Checkpoint 2 records the original three tests. Two further tests were added after Test C.

- [1. Tool versions and repository SSH authentication.](docs/screenshots/cp1-versions.png)
- [2. Local application and original three passing tests.](docs/screenshots/cp2-local.png)
- [3. Initial GitHub repository file list after renaming.](docs/screenshots/cp3-repository.png)
- [4. Hosted test job and selected lines from the GitHub Actions log.](docs/screenshots/cp4-test.png)
- [5. Manual deployment with Docker hello-world output.](docs/screenshots/cp5-manual.png)
- [6. GitHub runner API and service status after reboot.](docs/screenshots/cp6-runner.png)
- [7. Successful test and deployment jobs in run 1.](docs/screenshots/cp6-deploy-green.png)
- [8. First automatic deployment, revision b8fd935.](docs/screenshots/cp6-live.png)
- [9. Test A. Personalized page after the first merge.](docs/screenshots/test-a.png)
- [10. Test B. Failed assertion, blocked merge and unchanged version.](docs/screenshots/test-b.png)
- [11. Test C. Deliberately incorrect heading.](docs/screenshots/test-c-broken.png)
- [12. Test C. Previous image restored without rebuilding.](docs/screenshots/test-c-image.png)
- [13. Test C. Reverted code deployed with a new identifier.](docs/screenshots/test-c-revert.png)

## Paper

[IEEE conference paper and appendix](docs/paper.pdf) · [LaTeX source](docs/paper.tex) · [Release v1.0](https://github.com/Lynnield/itsd85-lab6-bsit4c-que/releases/tag/v1.0)

To rebuild the paper, run `pdflatex paper.tex` twice inside `docs` with IEEEtran installed.
