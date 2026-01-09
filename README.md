# Myinvoice

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.3.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

### Production Build

To build the project for production, run:

```bash
npm run build
```

This will:
- Compile your project in production mode
- Optimize the code (minification, tree-shaking)
- Use `environment.prod.ts` (production API URL)
- Store the build artifacts in `dist/myinvoice/browser/`

### Development Build

For a development build:

```bash
npm run build:dev
```

**Important**: Before deploying, ensure your production environment variables are configured correctly in `src/environments/environment.prod.ts` (especially the API URL).

The build output is a static website that can be deployed on your VPS and served by nginx.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Deployment

### Quick Deploy

Use the deployment script:

```bash
chmod +x deploy.sh
./deploy.sh
```

### Manual Deploy

Copy files from `dist/myinvoice/browser/` to `/var/www/myinvoice/myinvoice/` on your VPS using `scp` or `rsync`.

### CI/CD

The project includes a `.gitlab-ci.yml` file for automated build and deployment. See `BUILD.md` for detailed instructions.

For more deployment information, see:
- `BUILD.md` - Complete build and deployment guide
- `DEPLOY.md` - Detailed deployment instructions

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
