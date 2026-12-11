# Phase 20.1 — Staging Deployment Readiness

**Assessment date:** 2026-12-11  
**Repository:** `sarathmc/project-delivery-scenario-simulator`  
**Branch:** `main`  
**HEAD:** `73e69cae2983ef70bf7471fb97ced6615e7c2d98`  
**Outcome:** **READY WITH CONFIGURATION REQUIREMENTS**

## Executive summary

The application can be deployed as a private staging/demo site without application source, dependency, test, or CI changes.

The recommended platform is **Vercel** because it supports private deployment protection on all plans, HTTPS, preview deployments, and an Angular framework preset. GitHub Pages is not recommended because it does not provide private access for a project site.

Deployment remains subject to:

- Enabling deployment protection.
- Setting the build and output settings.
- Providing a staging-only URL and branding.
- Adding no-index/no-follow metadata or headers.
- Keeping the production audit gate visible and failing.
- Using only synthetic/demo data.

No deployment was performed.

## 1. Existing deployment infrastructure

### Angular build

`angular.json` defines:

- Project: `delivery-scenario-simulator`
- Builder: `@angular-devkit/build-angular:application`
- Output path: `dist/delivery-scenario-simulator`
- Production default configuration
- Output hashing enabled in production
- Initial bundle warning budget: 500 kB
- Initial bundle error budget: 1 MB
- Component style warning budget: 4 kB
- Component style error budget: 8 kB

### Package scripts

`package.json` provides:

```text
npm run build
```

The production build output is:

```text
dist/delivery-scenario-simulator/browser
```

The build also creates `dist/delivery-scenario-simulator/prerendered-routes.json`, but the application does not use server-side rendering.

### Routing

The application has:

- A root route that lazy-loads the simulator dashboard.
- A wildcard route that redirects to the root.

The hosting platform must rewrite unknown paths to `index.html` so direct navigation and SPA routing remain functional.

### Base href and assets

`src/index.html` declares:

```html
<base href="/">
```

The deployment should therefore use a root-domain URL or a host that supports a root path. A repository subpath deployment requires a separate `base href` change and is not recommended without approval.

Public assets include `favicon.ico`. The build copies public assets into the browser output.

### Existing hosting configuration

No repository configuration exists for:

- GitHub Pages
- Firebase Hosting
- Vercel
- Netlify
- AWS S3/CloudFront
- Docker/container deployment
- Custom server or rewrite configuration

No environment files or application environment configuration are present.

### CI

The existing workflow:

- Uses Node.js 22.23.5 and npm 10.9.9.
- Runs `npm ci`.
- Checks dependency integrity.
- Runs unit tests.
- Runs the production build.
- Runs Playwright.
- Runs Gitleaks.
- Runs the unsuppressed production audit.

The workflow does not deploy artifacts. The production audit job intentionally fails on the seven Angular findings.

## 2. Recommended staging platform

**Recommended: Vercel private preview/staging deployment**

Reasons:

- Angular is a supported framework preset.
- HTTPS is provided.
- Vercel Authentication is available on all plans.
- Deployment protection can be enabled for preview and production URLs.
- GitHub integration can deploy from `main` or a dedicated staging branch.
- Rollback to a previous deployment is available through the platform.
- No repository configuration change is required for a basic static deployment.

Alternative platform:

- A private static host with equivalent authentication, HTTPS, SPA rewrites, and rollback may also be used.
- GitHub Pages is not recommended for private staging because project sites do not provide access restriction suitable for this requirement.

## 3. Deployment procedure

### Pre-deployment

1. Confirm the approved Git commit is `73e69cae2983ef70bf7471fb97ced6615e7c2d98`.
2. Confirm the CI functional job and Gitleaks job are acceptable for the intended staging use.
3. Keep the production audit failure visible and documented.
4. Confirm the deployment contains no real customer or personal data.
5. Confirm the staging URL is not indexed.

### Platform setup

1. Create a private Vercel project linked to `sarathmc/project-delivery-scenario-simulator`.
2. Select Angular as the framework preset.
3. Set Node.js to `22.23.5`.
4. Set build command:

```text
npm run build
```

5. Set output directory:

```text
dist/delivery-scenario-simulator/browser
```

6. Set SPA fallback to `index.html`.
7. Enable Vercel Authentication for the staging deployment environment.
8. Restrict project access to approved users.
9. Set a custom staging hostname if required.
10. Confirm HTTPS is enforced.

### Deployment

1. Deploy the approved commit through the Vercel dashboard or an explicitly authorized deployment workflow.
2. Confirm the deployment is protected before sharing the URL.
3. Validate:
   - Application loads.
   - Direct navigation works.
   - Browser refresh works.
   - Local browser storage works.
   - Exports download successfully.
   - No console errors appear.
   - The staging banner/label is visible.
   - Search-engine indexing is disabled.

No repository change is required for this procedure.

## 4. Access restriction strategy

Recommended:

- Enable Vercel Authentication for all staging deployments.
- Grant access only to approved team/project viewers.
- Avoid public shareable links.
- Avoid password protection unless a separate paid plan or approved password-management process is available.
- Use a dedicated staging project or environment rather than a production project.
- Do not add secrets to frontend code or environment variables exposed to the browser.

Optional stronger controls:

- Trusted IPs, if available at the account tier.
- A private custom domain.
- Short-lived access grants for reviewers.

## 5. Security limitations

The staging deployment is not production-approved.

Known limitations:

- Seven Angular production vulnerability records remain:
  - 4 high
  - 3 moderate
- The production audit intentionally fails.
- The app is browser-only and uses local storage; it contains no backend authentication or server-side processing.
- The application does not currently expose any backend environment variable or secret requirement.
- Frontend bundles must be treated as public even when the deployment is access-protected.
- Deployment protection does not remove vulnerable client-side packages.
- A private staging URL can still be exposed through screenshots, browser history, or shareable links.

Required staging labeling:

- Display a visible “STAGING / DEMO — NOT FOR PRODUCTION” indicator.
- Document that the environment contains synthetic/demo data only.
- Do not present the deployment as security-cleared or production-ready.

## 6. Required configuration

### Repository configuration

No repository change is required for basic deployment.

Optional platform configuration, if the dashboard does not provide the needed settings:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist/delivery-scenario-simulator/browser",
  "framework": "angular",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Robots-Tag",
          "value": "noindex, nofollow"
        }
      ]
    }
  ]
}
```

This configuration is proposed only as a platform setting. It has not been added to the repository.

### Environment variables

None are required by the current application.

No secret is required for a basic static deployment.

### GitHub Actions secrets

None are required for a dashboard-managed deployment.

If deployment is automated through GitHub Actions later, the platform-specific deployment token would be stored as a GitHub Actions secret. It must not be committed or exposed in frontend bundles.

### Domain and HTTPS

- Use HTTPS only.
- Use a dedicated staging hostname.
- Keep the root base href.
- Avoid a repository subpath unless the application is rebuilt with a matching base href.

## 7. Rollback plan

1. Retain the previous successful deployment in the hosting platform.
2. If a staging deployment fails:
   - Disable or revoke the affected deployment URL.
   - Promote the last known-good deployment.
   - Verify the protected URL, HTTPS, SPA fallback, and smoke-test flows.
3. Do not roll back by changing application source or dependencies.
4. Keep the audit failure documented across rollback and redeployment.

## 8. Deployment proceedability

The application can proceed to private staging deployment without application changes.

The following are external configuration requirements:

- Private deployment protection.
- HTTPS and dedicated staging hostname.
- SPA fallback.
- No-index headers.
- Visible demo/staging labeling.
- Approved access list.

## 9. Final outcome

**READY WITH CONFIGURATION REQUIREMENTS**

The repository is deployable as a private static staging/demo application. Deployment must not be represented as production-ready and must preserve the existing security gate and documented Angular vulnerability findings.
