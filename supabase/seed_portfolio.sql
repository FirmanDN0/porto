begin;

-- Profile
update public.profiles
set
  full_name = 'Firman Dwi Nugraha',
  professional_title = 'Full Stack Web Developer',
  headline = 'Building thoughtful web applications from interface to database',
  short_introduction = 'Full Stack Web Developer based in Sidoarjo, East Java, with interests in software development, system design, and building practical digital solutions.',
  detailed_biography = 'Firman Dwi Nugraha is a web developer from Sidoarjo, East Java, who studied Information Systems, Networks, and Applications (SIJA) at SMK Telkom Sidoarjo. His interests include full-stack web development, software engineering, databases, IoT, and rule-based AI. He enjoys combining programming, system analysis, and interface design to turn practical ideas into functional applications.',
  profile_image_url = null,
  location = 'Sidoarjo, East Java, Indonesia',
  email = null,
  phone = null,
  availability_status = null,
  personal_interests = '["Reading","Philosophy","Literature","Technology","Software Development","Game Development"]'::jsonb,
  cv_url = null,
  primary_cta_label = 'View projects',
  primary_cta_url = '/projects',
  secondary_cta_label = 'Get in touch',
  secondary_cta_url = '/#contact',
  show_email = false,
  show_phone = false;

insert into public.profiles (
  full_name,
  professional_title,
  headline,
  short_introduction,
  detailed_biography,
  profile_image_url,
  location,
  email,
  phone,
  availability_status,
  personal_interests,
  cv_url,
  primary_cta_label,
  primary_cta_url,
  secondary_cta_label,
  secondary_cta_url,
  show_email,
  show_phone
)
select
  'Firman Dwi Nugraha',
  'Full Stack Web Developer',
  'Building thoughtful web applications from interface to database',
  'Full Stack Web Developer based in Sidoarjo, East Java, with interests in software development, system design, and building practical digital solutions.',
  'Firman Dwi Nugraha is a web developer from Sidoarjo, East Java, who studied Information Systems, Networks, and Applications (SIJA) at SMK Telkom Sidoarjo. His interests include full-stack web development, software engineering, databases, IoT, and rule-based AI. He enjoys combining programming, system analysis, and interface design to turn practical ideas into functional applications.',
  null,
  'Sidoarjo, East Java, Indonesia',
  null,
  null,
  null,
  '["Reading","Philosophy","Literature","Technology","Software Development","Game Development"]'::jsonb,
  null,
  'View projects',
  '/projects',
  'Get in touch',
  '/#contact',
  false,
  false
where not exists (select 1 from public.profiles);

-- Website settings
update public.site_settings
set
  website_title = 'Firman Dwi Nugraha | Full Stack Web Developer',
  website_description = 'Portfolio of Firman Dwi Nugraha, a Full Stack Web Developer from Sidoarjo, East Java.',
  favicon_url = null,
  website_logo_url = null,
  default_seo_title = 'Firman Dwi Nugraha | Portfolio',
  default_seo_description = 'Explore the projects and technical skills of Firman Dwi Nugraha, a Full Stack Web Developer.',
  open_graph_image_url = null,
  footer_content = 'Building practical and thoughtful digital systems.',
  copyright_text = 'Copyright Firman Dwi Nugraha',
  navigation_config = '[{"label":"Work","href":"/#work","visible":true},{"label":"About","href":"/#about","visible":true},{"label":"Skills","href":"/#skills","visible":true},{"label":"Contact","href":"/#contact","visible":true}]'::jsonb,
  contact_form_available = true;

insert into public.site_settings (
  website_title,
  website_description,
  favicon_url,
  website_logo_url,
  default_seo_title,
  default_seo_description,
  open_graph_image_url,
  footer_content,
  copyright_text,
  navigation_config,
  contact_form_available
)
select
  'Firman Dwi Nugraha | Full Stack Web Developer',
  'Portfolio of Firman Dwi Nugraha, a Full Stack Web Developer from Sidoarjo, East Java.',
  null,
  null,
  'Firman Dwi Nugraha | Portfolio',
  'Explore the projects and technical skills of Firman Dwi Nugraha, a Full Stack Web Developer.',
  null,
  'Building practical and thoughtful digital systems.',
  'Copyright Firman Dwi Nugraha',
  '[{"label":"Work","href":"/#work","visible":true},{"label":"About","href":"/#about","visible":true},{"label":"Skills","href":"/#skills","visible":true},{"label":"Contact","href":"/#contact","visible":true}]'::jsonb,
  true
where not exists (select 1 from public.site_settings);

-- Section visibility and order
insert into public.site_sections (section_key, title, is_visible, display_order)
values
  ('hero', 'Hero', true, 10),
  ('projects', 'Projects', true, 20),
  ('about', 'About', true, 30),
  ('skills', 'Skills', true, 40),
  ('education', 'Education', true, 50),
  ('experience', 'Experience', false, 60),
  ('certifications', 'Certifications', false, 70),
  ('contact', 'Contact', true, 80),
  ('footer', 'Footer', true, 90)
ON CONFLICT (section_key) DO UPDATE SET
  title = excluded.title,
  is_visible = excluded.is_visible,
  display_order = excluded.display_order;

-- Project categories
insert into public.project_categories (name, slug, description, display_order, is_visible)
values
  ('Web Application', 'web-application', 'Web applications and full-stack software projects.', 10, true),
  ('Marketplace', 'marketplace', 'Marketplace platforms and service ordering systems.', 20, true),
  ('IoT and AI', 'iot-and-ai', 'Internet of Things and rule-based artificial intelligence projects.', 30, true)
ON CONFLICT (slug) DO UPDATE SET
  name = excluded.name,
  description = excluded.description,
  display_order = excluded.display_order,
  is_visible = excluded.is_visible;

-- Technologies
insert into public.technologies (name, slug, icon, description, external_url)
values
  ('Next.js', 'next-js', null, 'React framework for full-stack web applications.', null),
  ('React', 'react', null, 'JavaScript library for building user interfaces.', null),
  ('TypeScript', 'typescript', null, 'Typed JavaScript for application development.', null),
  ('Tailwind CSS', 'tailwind-css', null, 'Utility-first CSS framework.', null),
  ('Prisma', 'prisma', null, 'Database ORM for application data access.', null),
  ('PostgreSQL', 'postgresql', null, 'Relational database system.', null),
  ('Supabase', 'supabase', null, 'Backend platform for PostgreSQL, authentication, and storage.', null),
  ('Supabase Storage', 'supabase-storage', null, 'Object storage used for application media.', null),
  ('Node.js', 'node-js', null, 'JavaScript runtime for server-side application logic.', null),
  ('Laravel', 'laravel', null, 'PHP framework for web applications.', null),
  ('PHP', 'php', null, 'Server-side web programming language.', null),
  ('MySQL', 'mysql', null, 'Relational database system.', null),
  ('Blade', 'blade', null, 'Laravel server-side templating engine.', null),
  ('JavaScript', 'javascript', null, 'Programming language for web applications.', null),
  ('ESP32', 'esp32', null, 'Microcontroller platform for IoT devices.', null),
  ('MicroPython', 'micropython', null, 'Python implementation for microcontrollers.', null),
  ('Python', 'python', null, 'Programming language for software and automation.', null),
  ('Firebase Realtime Database', 'firebase-realtime-database', null, 'Cloud-hosted real-time database.', null),
  ('Rule-Based AI', 'rule-based-ai', null, 'Decision system based on defined rules and thresholds.', null),
  ('Vercel', 'vercel', null, 'Application deployment platform.', null)
ON CONFLICT (slug) DO UPDATE SET
  name = excluded.name,
  description = excluded.description;

-- Featured projects
insert into public.projects (
  title,
  slug,
  short_description,
  detailed_description,
  category_id,
  thumbnail_url,
  cover_image_url,
  development_start_date,
  development_end_date,
  status,
  project_role,
  github_url,
  live_demo_url,
  additional_links,
  background,
  problem_statement,
  proposed_solution,
  features,
  development_process,
  technical_architecture,
  outcomes,
  is_featured,
  is_published,
  is_visible,
  display_order,
  seo_title,
  seo_description
)
values (
  'RTS',
  'rts',
  'A full-stack creative production and project management web application.',
  'RTS is a full-stack web application repository for managing creative production work, portfolio content, client tracking, and operational media. The implemented system includes public-facing portfolio and service areas alongside administrative project management and generated documents.',
  (select id from public.project_categories where slug = 'web-application'),
  null,
  null,
  null,
  null,
  'published',
  'Full-stack developer',
  'https://github.com/FirmanDN0/rts-',
  null,
  '[]'::jsonb,
  'The project addresses a need to organize creative production work in one web-based system, from public portfolio presentation through internal project and client records.',
  'Creative work involving project content, client tracking, service selection, and administrative records can become difficult to manage across separate tools.',
  'The RTS repository implements a Next.js application with a public interface and protected administrative workflows, backed by Prisma and PostgreSQL data access.',
  '["Portfolio and service presentation","Project and portfolio CRUD workflows","Client and consultation tracking","Project progress and status management","Service agreements and printable documents","PDF and image export workflows","Pricing and smart estimate calculations","Media and storage-oriented project workflows"]'::jsonb,
  'The repository uses the Next.js App Router with separate public routes and an administrative dashboard. Server API routes handle application data operations, while React components provide interactive management and document interfaces.',
  'The application uses Next.js and React with TypeScript, Prisma ORM, PostgreSQL, Supabase-compatible storage patterns, and server route handlers. The repository also includes document rendering and export utilities, and a rule-based pricing engine.',
  null,
  true,
  true,
  true,
  10,
  'RTS - Full-Stack Project',
  'RTS is a full-stack creative production and project management web application built with Next.js, React, Prisma, and PostgreSQL.'
)
ON CONFLICT (slug) DO UPDATE SET
  title = excluded.title,
  short_description = excluded.short_description,
  detailed_description = excluded.detailed_description,
  category_id = excluded.category_id,
  status = excluded.status,
  project_role = excluded.project_role,
  github_url = excluded.github_url,
  additional_links = excluded.additional_links,
  background = excluded.background,
  problem_statement = excluded.problem_statement,
  proposed_solution = excluded.proposed_solution,
  features = excluded.features,
  development_process = excluded.development_process,
  technical_architecture = excluded.technical_architecture,
  outcomes = excluded.outcomes,
  is_featured = excluded.is_featured,
  is_published = excluded.is_published,
  is_visible = excluded.is_visible,
  display_order = excluded.display_order,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

insert into public.projects (
  title, slug, short_description, detailed_description, category_id,
  status, project_role, github_url, live_demo_url, additional_links,
  background, problem_statement, proposed_solution, features,
  development_process, technical_architecture, outcomes,
  is_featured, is_published, is_visible, display_order,
  seo_title, seo_description
)
values (
  'Service Marketplace',
  'service-marketplace',
  'A web marketplace for listing services and managing provider-customer orders.',
  'Service Marketplace is a personal or academic web development project that connects service providers with customers through role-based accounts, service packages, order workflows, internal payments, communication, and feedback.',
  (select id from public.project_categories where slug = 'marketplace'),
  'published',
  'Personal / academic full-stack project',
  null,
  null,
  '[]'::jsonb,
  'The project explores how a marketplace can organize different user roles and a complete service-ordering workflow in a single web application.',
  'Customers need a structured way to find services and order packages, while providers and administrators require tools to manage listings, orders, and financial activity.',
  'The application applies role-based authentication and separates administrator, provider, and customer workflows. It organizes services into configurable packages and supports order, wallet, notification, and review processes.',
  '["Role-based authentication","Administrator, provider, and customer roles","Service listings","Basic, Standard, and Premium service packages","Order management","Internal wallet system","Top-up and withdrawal management","Messaging","Notifications","Ratings and reviews"]'::jsonb,
  'The project was developed as a personal or academic software system, using server-rendered Laravel views and a relational database for core marketplace records.',
  'Laravel with Blade provides the web interface and application structure. PHP implements server-side behavior, MySQL stores persistent records, and JavaScript supports interactive browser functionality.',
  null,
  true,
  true,
  true,
  20,
  'Service Marketplace - Web Application',
  'A Laravel-based service marketplace with role-based accounts, service packages, orders, wallet features, messaging, and reviews.'
)
ON CONFLICT (slug) DO UPDATE SET
  title = excluded.title,
  short_description = excluded.short_description,
  detailed_description = excluded.detailed_description,
  category_id = excluded.category_id,
  status = excluded.status,
  project_role = excluded.project_role,
  github_url = excluded.github_url,
  live_demo_url = excluded.live_demo_url,
  additional_links = excluded.additional_links,
  background = excluded.background,
  problem_statement = excluded.problem_statement,
  proposed_solution = excluded.proposed_solution,
  features = excluded.features,
  development_process = excluded.development_process,
  technical_architecture = excluded.technical_architecture,
  outcomes = excluded.outcomes,
  is_featured = excluded.is_featured,
  is_published = excluded.is_published,
  is_visible = excluded.is_visible,
  display_order = excluded.display_order,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

insert into public.projects (
  title, slug, short_description, detailed_description, category_id,
  status, project_role, github_url, live_demo_url, additional_links,
  background, problem_statement, proposed_solution, features,
  development_process, technical_architecture, outcomes,
  is_featured, is_published, is_visible, display_order,
  seo_title, seo_description
)
values (
  'Smart Dispenser with IoT and AI',
  'smart-dispenser-iot-ai',
  'An intelligent water dispenser with IoT telemetry and rule-based safety classification.',
  'Smart Dispenser is an intelligent water dispenser project that combines ESP32 hardware, embedded Python, cloud services, and a web dashboard. It uses rule-based safety classification to monitor operating conditions and protect the pump and reservoir.',
  (select id from public.project_categories where slug = 'iot-and-ai'),
  'published',
  'Personal / academic IoT project',
  null,
  null,
  '[]'::jsonb,
  'The project explores the integration of embedded hardware, real-time cloud data, and a web-based monitoring interface for automated water dispensing.',
  'The dispenser must detect operating conditions, prevent unsafe pump behavior, monitor water status, and make telemetry available for inspection.',
  'An ESP32-based controller reads sensors and controls the pump. Telemetry is sent through Firebase Realtime Database, while a Next.js dashboard presents real-time measurements and rule-based classifications.',
  '["Automatic cup detection","Water reservoir monitoring","Water volume measurement","Spill detection","Automatic pump control","Emergency pump shutdown","Dry-run protection","Real-time telemetry dashboard","Rule-based safety classification","Cloud integration"]'::jsonb,
  'The system was developed across hardware, embedded software, cloud integration, and web dashboard layers. Sensor readings and pump state were used to produce real-time telemetry and safety decisions.',
  'The dispenser uses an ESP32, MicroPython, and connected sensors. Python supports processing logic, Firebase Realtime Database provides cloud telemetry, and Next.js with Node.js presents and supports dashboard functionality.',
  null,
  true,
  true,
  true,
  30,
  'Smart Dispenser with IoT and AI',
  'An intelligent water dispenser project using ESP32, MicroPython, Firebase, Next.js, Node.js, and rule-based AI.'
)
ON CONFLICT (slug) DO UPDATE SET
  title = excluded.title,
  short_description = excluded.short_description,
  detailed_description = excluded.detailed_description,
  category_id = excluded.category_id,
  status = excluded.status,
  project_role = excluded.project_role,
  github_url = excluded.github_url,
  live_demo_url = excluded.live_demo_url,
  additional_links = excluded.additional_links,
  background = excluded.background,
  problem_statement = excluded.problem_statement,
  proposed_solution = excluded.proposed_solution,
  features = excluded.features,
  development_process = excluded.development_process,
  technical_architecture = excluded.technical_architecture,
  outcomes = excluded.outcomes,
  is_featured = excluded.is_featured,
  is_published = excluded.is_published,
  is_visible = excluded.is_visible,
  display_order = excluded.display_order,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

-- Project technology relationships
insert into public.project_technologies (project_id, technology_id)
select p.id, t.id
from public.projects p
cross join public.technologies t
where p.slug = 'rts'
  and t.slug in ('next-js','react','typescript','tailwind-css','prisma','postgresql','supabase','supabase-storage','node-js','vercel')
ON CONFLICT DO NOTHING;

insert into public.project_technologies (project_id, technology_id)
select p.id, t.id
from public.projects p
cross join public.technologies t
where p.slug = 'service-marketplace'
  and t.slug in ('laravel','php','mysql','blade','javascript')
ON CONFLICT DO NOTHING;

insert into public.project_technologies (project_id, technology_id)
select p.id, t.id
from public.projects p
cross join public.technologies t
where p.slug = 'smart-dispenser-iot-ai'
  and t.slug in ('esp32','micropython','python','next-js','node-js','firebase-realtime-database','rule-based-ai')
ON CONFLICT DO NOTHING;

-- Education
update public.education
set
  field_of_study = 'Information Systems, Networks, and Applications (SIJA)',
  degree = null,
  start_date = null,
  end_date = null,
  currently_studying = false,
  description = 'Studying Information Systems, Networks, and Applications at SMK Telkom Sidoarjo.',
  display_order = 10,
  is_visible = true
where institution_name = 'SMK Telkom Sidoarjo';

insert into public.education (
  institution_name,
  institution_logo_url,
  field_of_study,
  degree,
  start_date,
  end_date,
  currently_studying,
  description,
  display_order,
  is_visible
)
select
  'SMK Telkom Sidoarjo',
  null,
  'Information Systems, Networks, and Applications (SIJA)',
  null,
  null,
  null,
  false,
  'Studying Information Systems, Networks, and Applications at SMK Telkom Sidoarjo.',
  10,
  true
where not exists (
  select 1 from public.education
  where institution_name = 'SMK Telkom Sidoarjo'
);

-- GitHub social link
insert into public.social_links (platform_name, profile_url, platform_icon, display_order, is_visible)
select 'GitHub', 'https://github.com/FirmanDN0', 'github', 10, true
where not exists (
  select 1 from public.social_links
  where lower(platform_name) = 'github'
    or profile_url = 'https://github.com/FirmanDN0'
);

update public.social_links
set
  profile_url = 'https://github.com/FirmanDN0',
  platform_icon = 'github',
  display_order = 10,
  is_visible = true
where lower(platform_name) = 'github'
   or profile_url = 'https://github.com/FirmanDN0';

-- Skill categories
insert into public.skill_categories (name, slug, description, display_order, is_visible)
values
  ('Frontend Development', 'frontend-development', 'Technologies for building user interfaces and web experiences.', 10, true),
  ('Backend Development', 'backend-development', 'Server-side application and API technologies.', 20, true),
  ('Database and Cloud', 'database-and-cloud', 'Data storage, backend services, and cloud deployment.', 30, true),
  ('Programming', 'programming', 'Programming languages used for software and embedded development.', 40, true),
  ('Internet of Things', 'internet-of-things', 'Hardware, sensors, integration, and IoT communication.', 50, true),
  ('Artificial Intelligence', 'artificial-intelligence', 'Structured decision systems and data analysis.', 60, true),
  ('Development Tools', 'development-tools', 'Tools used for source control, editing, and design.', 70, true),
  ('Software Engineering', 'software-engineering', 'Methods for analyzing, designing, and structuring software systems.', 80, true),
  ('Soft Skills', 'soft-skills', 'Professional and personal working skills.', 90, true)
ON CONFLICT (slug) DO UPDATE SET
  name = excluded.name,
  description = excluded.description,
  display_order = excluded.display_order,
  is_visible = excluded.is_visible;

-- Skills
insert into public.skills (name, category_id, icon, description, display_order, is_visible)
select v.name, c.id, null, null, v.ordinality::integer, true
from (
  values
    ('Frontend Development', 'HTML', 10),
    ('Frontend Development', 'CSS', 20),
    ('Frontend Development', 'JavaScript', 30),
    ('Frontend Development', 'React', 40),
    ('Frontend Development', 'Next.js', 50),
    ('Frontend Development', 'Blade', 60),
    ('Backend Development', 'PHP', 10),
    ('Backend Development', 'Laravel', 20),
    ('Backend Development', 'Node.js', 30),
    ('Backend Development', 'REST API Integration', 40),
    ('Database and Cloud', 'MySQL', 10),
    ('Database and Cloud', 'PostgreSQL', 20),
    ('Database and Cloud', 'Supabase', 30),
    ('Database and Cloud', 'Firebase', 40),
    ('Database and Cloud', 'Vercel', 50),
    ('Programming', 'Python', 10),
    ('Programming', 'MicroPython', 20),
    ('Internet of Things', 'ESP32', 10),
    ('Internet of Things', 'Sensor Integration', 20),
    ('Internet of Things', 'Hardware and Software Integration', 30),
    ('Internet of Things', 'IoT Communication', 40),
    ('Artificial Intelligence', 'Rule-Based AI', 10),
    ('Artificial Intelligence', 'Data Analysis', 20),
    ('Development Tools', 'Git', 10),
    ('Development Tools', 'GitHub', 20),
    ('Development Tools', 'Visual Studio Code', 30),
    ('Development Tools', 'Figma', 40),
    ('Software Engineering', 'UI/UX Design', 10),
    ('Software Engineering', 'System Analysis and Design', 20),
    ('Software Engineering', 'Database Design', 30),
    ('Software Engineering', 'UML', 40),
    ('Soft Skills', 'Critical Thinking', 10),
    ('Soft Skills', 'Problem Solving', 20),
    ('Soft Skills', 'Analytical Thinking', 30),
    ('Soft Skills', 'Adaptability', 40),
    ('Soft Skills', 'Independent Learning', 50),
    ('Soft Skills', 'Team Collaboration', 60)
) as v(category_name, name, ordinality)
join public.skill_categories c
  on c.name = v.category_name
where not exists (
  select 1 from public.skills s
  where s.name = v.name
    and s.category_id = c.id
);

commit;

-- Verification queries
-- select full_name, professional_title, location, personal_interests, show_email, show_phone from public.profiles;
-- select name, slug, is_visible, display_order from public.project_categories order by display_order;
-- select title, slug, status, is_published, is_visible, is_featured, display_order from public.projects order by display_order;
-- select p.title, t.name from public.project_technologies pt join public.projects p on p.id = pt.project_id join public.technologies t on t.id = pt.technology_id order by p.display_order, t.name;
-- select c.name as category, s.name as skill, s.display_order from public.skills s join public.skill_categories c on c.id = s.category_id order by c.display_order, s.display_order;
-- select institution_name, field_of_study, degree, start_date, end_date, currently_studying, is_visible from public.education;
-- select platform_name, profile_url, is_visible from public.social_links;
-- select website_title, default_seo_title, contact_form_available from public.site_settings;
-- select section_key, title, is_visible, display_order from public.site_sections order by display_order;
