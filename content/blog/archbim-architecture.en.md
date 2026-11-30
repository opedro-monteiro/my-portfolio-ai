A BIM model is more than a 3D drawing: every wall, floor and window carries data. The catch is that the volume and complexity of that information make manual analysis hard, especially for small studios. ArchBIM started from one question: **how can a web application combine BIM and AI to help architects analyze and develop their projects?**

It is my Computer Science final project at PUC Goiás (2025), advised by Prof. Daniel Correa da Silva, who has worked with me since my undergraduate research. The platform evolved from the Lion X Pro backend, and the [repository](https://github.com/opedro-monteiro/arch.bim) holds the README, the images and the thesis (in Portuguese). The project is still in progress. The product interface is in Portuguese too.

<figure>
<a href="/projects/lionxpro/render-3d-model.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/render-3d-model.png" alt="3D model of a house open in the ArchBIM viewer, with the Analyze Model button at the top left" width="1891" height="957" loading="lazy" decoding="async"></a>
<figcaption>A Revit model in the browser. The “Analisar Modelo” (analyze model) button sends the project data to the AI agent.</figcaption>
</figure>

## What the platform does

The domain is a short hierarchy: **user → enterprise → project → model**. An enterprise is a real estate development. A project only exists inside an enterprise, a model only exists inside a project, and each user can only access their own data.

On top of that: sign-up and login, enterprise and project management, Revit (`.rvt`) uploads, 3D viewing in the browser, automated model analysis and a chat to ask questions about the model.

<figure>
<a href="/projects/lionxpro/dashboard.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/dashboard.png" alt="ArchBIM dashboard with enterprise and project counters and the card of an enterprise in planning" width="1918" height="962" loading="lazy" decoding="async"></a>
<figcaption>The dashboard summarizes enterprises and projects by status.</figcaption>
</figure>

<figure>
<a href="/projects/lionxpro/view-enterprise.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/view-enterprise.png" alt="Enterprise detail screen with image, description, location, status and value" width="1918" height="962" loading="lazy" decoding="async"></a>
<figcaption>An enterprise groups projects and keeps location, status and financial data.</figcaption>
</figure>

<figure>
<a href="/projects/lionxpro/project-manager.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/project-manager.png" alt="Project management table with search, enterprise filter, construction area and actions" width="1918" height="962" loading="lazy" decoding="async"></a>
<figcaption>Project management, with search and filtering by enterprise.</figcaption>
</figure>

Requirements came from meetings with an architect and professor and his team. Those sessions produced the functional and non-functional requirements that guided the implementation.

## The architecture in one diagram

There are three independent blocks: the application (frontend and backend), Autodesk Platform Services and the AI workflow. The backend sits in the middle and is the only one that talks to all of them.

<figure>
<a href="/projects/lionxpro/infra.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/infra.png" alt="Infrastructure diagram: Next.js on Vercel calls the NestJS backend over HTTPS with JWT; the backend, in an AWS private subnet, uses RDS, S3 and SES and sends authenticated requests to Autodesk APS and to n8n, which calls OpenAI" width="930" height="514" loading="lazy" decoding="async"></a>
<figcaption>Simplified infrastructure. Credentials and integrations stay in the backend.</figcaption>
</figure>

- **Frontend:** Next.js and React, with Tailwind CSS and shadcn/ui, on Vercel.
- **Backend:** NestJS and TypeScript in a Docker container, exposing a JWT-authenticated REST API.
- **Data:** PostgreSQL with Prisma ORM. In development the database runs in a container; in the infrastructure design, on Amazon RDS.
- **AWS services:** S3 for files and SES for email.
- **External services:** Autodesk APS for the models; n8n and OpenAI for AI.

## Backend and frontend organized by domain

On the backend I combined NestJS modules with Domain-Driven Design and Clean Architecture. Authentication, upload, the APS integration and AI communication are separate modules. External integrations are wrapped in services with dependency inversion, so swapping a library or a vendor does not ripple through the rest of the code.

The frontend is split by domain as well. On screens I used the hook pattern to move logic out of the page and make testing easier.

<figure>
<div class="blog-figure-pair">
<a href="/projects/lionxpro/back-end-folders-organization.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/back-end-folders-organization.png" alt="Backend folder tree with prisma, src containing modules, types, utils and constants, test and Dockerfile" width="339" height="722" loading="lazy" decoding="async"></a>
<a href="/projects/lionxpro/front-end-folders-organization.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/front-end-folders-organization.png" alt="Frontend folder tree with src split into app, components, domains, hooks, lib and providers" width="273" height="630" loading="lazy" decoding="async"></a>
</div>
<figcaption>Folder structure of the backend (left) and the frontend (right).</figcaption>
</figure>

The price is more files and more indirection than a simple CRUD would need. What justifies it is the number of external dependencies: Autodesk, AWS, n8n and OpenAI.

## From a Revit file to the viewer

1. The backend validates the file and stores it temporarily.
2. The file is sent to Autodesk Platform Services.
3. The Model Derivative API converts the model into a viewable format. The conversion is asynchronous, and the application tracks its status.
4. APS returns a **URN**, which is saved in the database.
5. With the URN, the Viewer SDK renders the model on the frontend, and the backend queries metadata and properties.

The URN ties it all together: the database never has to interpret the model, only to keep the reference used by both visualization and data extraction.

## The AI layer

To analyze a model, the backend uses the URN to fetch its data from APS and sends it to an **n8n** webhook. The workflow hands the data to an agent running OpenAI's **GPT-4.1**, with memory and a structured output parser, and then responds to the webhook.

<figure>
<a href="/projects/lionxpro/automation-for-read-3d-metadata.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/automation-for-read-3d-metadata.png" alt="n8n workflow: a webhook receives the request, an agent with an OpenAI model, memory and a structured output parser processes the data, and another node responds to the webhook" width="933" height="502" loading="lazy" decoding="async"></a>
<figcaption>The analysis workflow in n8n.</figcaption>
</figure>

There are two separate flows: one analyzes the model data, the other serves the chat. Chat answers use the data that has already been extracted and analyzed as context.

<figure>
<a href="/projects/lionxpro/IA-analyze.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/IA-analyze.png" alt="3D Analysis Assistant window showing an analysis summary and an energy efficiency section" width="717" height="757" loading="lazy" decoding="async"></a>
<figcaption>An analysis produced by the assistant: project summary first, then energy efficiency.</figcaption>
</figure>

In the example above, the assistant flags gaps and inconsistencies in the thermal performance data of floors, walls and openings. One caveat matters: the thesis shows that the integration works, but it **does not measure how accurate the analyses are**. The output helps an architect know where to look; it is not a certified assessment.

Using n8n kept AI orchestration out of the application code. In exchange, one more system joined the path, and controlling the workflow so the agent received the right context was one of the laborious parts.

## Security

The API uses JWT authentication, with password hashing, CORS control, input validation and credentials kept in environment variables. Keys and tokens for external services stay on the server.

## What was hard

- **APS documentation.** Many examples and tutorials relied on legacy stacks. Adapting authentication, upload and conversion to NestJS and Next.js took a lot of research.
- **Three systems, one flow.** The application, APS and AI are independent. Keeping them loosely coupled and the data consistent took planning, especially with an asynchronous conversion in the middle.
- **Partial failures.** Timeouts on large models, communication errors with APS, or a stored file with no matching database record. In a distributed system, handling these cases is part of the feature.

## What comes next

The extensions proposed in the thesis include geolocation and climate data to enrich the analyses, exportable reports, clash detection and real-time collaboration.

The biggest lesson was going through the whole cycle: gathering requirements, modeling the domain, defining the architecture, designing the interface and building it. The AI part is only useful because the path leading to it, from upload to metadata, works.

Want more? The images and the thesis are in the [ArchBIM repository](https://github.com/opedro-monteiro/arch.bim).
