# Deploying to the Raspberry Pi

Public address: https://3d-map.yoplayground.com

Every push to `main` starts the GitHub Actions workflow [Deploy to Pi](../.github/workflows/deploy.yml). It runs on the Pi's own runner, builds a Docker image, and restarts the site.

```
push to main -> GitHub Actions -> runner on the Pi -> docker build -> health check -> live
                                                        | fails          | fails
                                                  old site stays    previous image restored
```

## What is set up on the Pi

- Runner `pi5-3d-map` in `~/actions-runner-3d-map`, installed as a systemd service. It updates itself.
- Container `3d-map-web` on `127.0.0.1:8095`.
- The Cloudflare tunnel sends `3d-map.yoplayground.com` to `http://localhost:8095` (`/etc/cloudflared/config.yml`).

## Safety: this repo is public

A pull request from a stranger must never run on the Pi.

- GitHub is set to require approval for workflow runs from all external contributors (Settings > Actions > General). Keep it that way.
- Do not approve a run from a fork before reading its changes, including those under `.github/`.
- Do not add a `pull_request` trigger to a workflow that uses the self-hosted runner.

## Day to day

| Task | How |
|---|---|
| Deploy again without a new commit | `gh workflow run "Deploy to Pi"`, or the Run workflow button on GitHub |
| See the last deploys | `gh run list --workflow "Deploy to Pi"` |
| Check the runner | `systemctl status 'actions.runner.kritnambutt-3D-map.*'` |

## Updating 3d-engine

The engine version is pinned, so a push to `3D-engine` changes nothing here until you move the pin and push:

```
pnpm add github:kritnambutt/3D-engine#v<version>
```
