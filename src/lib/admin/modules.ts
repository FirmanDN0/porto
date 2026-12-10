export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'checkbox'
  | 'url'
  | 'email'
  | 'json'
  | 'tags'
  | 'repeatable'
  | 'links'
  | 'media'
  | 'select'

export type ModuleField = {
  name: string
  label: string
  type: FieldType
  required?: boolean
  full?: boolean
  optionsSource?: 'skill_categories'
}

export type AdminModule = {
  title: string
  table: string
  fields: ModuleField[]
  singleton?: boolean
  readLabel: string
}

export const adminModules: Record<string, AdminModule> = {
  profile: {
    title: 'Profile',
    table: 'profiles',
    singleton: true,
    readLabel: 'full_name',
    fields: [
      { name: 'full_name', label: 'Full name', type: 'text', required: true },
      { name: 'professional_title', label: 'Professional title', type: 'text' },
      { name: 'headline', label: 'Headline', type: 'textarea', full: true },
      { name: 'short_introduction', label: 'Short introduction', type: 'textarea', full: true },
      { name: 'detailed_biography', label: 'Detailed biography', type: 'textarea', full: true },
      { name: 'profile_image_url', label: 'Profile image', type: 'media' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'availability_status', label: 'Availability status', type: 'text' },
      { name: 'personal_interests', label: 'Personal interests', type: 'tags', full: true },
      { name: 'cv_url', label: 'CV document', type: 'media' },
      { name: 'primary_cta_label', label: 'Primary CTA label', type: 'text' },
      { name: 'primary_cta_url', label: 'Primary CTA URL', type: 'text' },
      { name: 'secondary_cta_label', label: 'Secondary CTA label', type: 'text' },
      { name: 'secondary_cta_url', label: 'Secondary CTA URL', type: 'text' },
      { name: 'show_email', label: 'Show email publicly', type: 'checkbox' },
      { name: 'show_phone', label: 'Show phone publicly', type: 'checkbox' },
    ],
  },
  categories: {
    title: 'Project categories',
    table: 'project_categories',
    readLabel: 'name',
    fields: [
      { name: 'name', label: 'Category name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'is_visible', label: 'Visible publicly', type: 'checkbox' },
    ],
  },
  technologies: {
    title: 'Technologies',
    table: 'technologies',
    readLabel: 'name',
    fields: [
      { name: 'name', label: 'Technology name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'icon', label: 'Icon name', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'external_url', label: 'External URL', type: 'url' },
    ],
  },
  skills: {
    title: 'Skills',
    table: 'skills',
    readLabel: 'name',
    fields: [
      { name: 'name', label: 'Skill name', type: 'text', required: true },
      { name: 'category_id', label: 'Skill category', type: 'select', optionsSource: 'skill_categories' },
      { name: 'icon', label: 'Icon name', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'is_visible', label: 'Visible publicly', type: 'checkbox' },
    ],
  },
  'skill-categories': {
    title: 'Skill categories',
    table: 'skill_categories',
    readLabel: 'name',
    fields: [
      { name: 'name', label: 'Category name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'is_visible', label: 'Visible publicly', type: 'checkbox' },
    ],
  },
  education: {
    title: 'Education',
    table: 'education',
    readLabel: 'institution_name',
    fields: [
      { name: 'institution_name', label: 'Institution', type: 'text', required: true },
      { name: 'institution_logo_url', label: 'Institution logo', type: 'media' },
      { name: 'field_of_study', label: 'Field of study', type: 'text' },
      { name: 'degree', label: 'Degree', type: 'text' },
      { name: 'start_date', label: 'Start date', type: 'date' },
      { name: 'end_date', label: 'End date', type: 'date' },
      { name: 'currently_studying', label: 'Currently studying', type: 'checkbox' },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'is_visible', label: 'Visible publicly', type: 'checkbox' },
    ],
  },
  experience: {
    title: 'Experience',
    table: 'experiences',
    readLabel: 'organization_name',
    fields: [
      { name: 'organization_name', label: 'Company or organization', type: 'text', required: true },
      { name: 'organization_logo_url', label: 'Organization logo', type: 'media' },
      { name: 'position', label: 'Position', type: 'text', required: true },
      { name: 'experience_type', label: 'Experience type', type: 'text' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'start_date', label: 'Start date', type: 'date' },
      { name: 'end_date', label: 'End date', type: 'date' },
      { name: 'currently_active', label: 'Currently active', type: 'checkbox' },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'responsibilities', label: 'Responsibilities', type: 'repeatable', full: true },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'is_visible', label: 'Visible publicly', type: 'checkbox' },
    ],
  },
  certifications: {
    title: 'Certifications',
    table: 'certifications',
    readLabel: 'name',
    fields: [
      { name: 'name', label: 'Certificate name', type: 'text', required: true },
      { name: 'issuing_organization', label: 'Issuing organization', type: 'text' },
      { name: 'issue_date', label: 'Issue date', type: 'date' },
      { name: 'expiration_date', label: 'Expiration date', type: 'date' },
      { name: 'credential_id', label: 'Credential ID', type: 'text' },
      { name: 'credential_url', label: 'Credential URL', type: 'url' },
      { name: 'certificate_image_url', label: 'Certificate image', type: 'media' },
      { name: 'description', label: 'Description', type: 'textarea', full: true },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'is_visible', label: 'Visible publicly', type: 'checkbox' },
    ],
  },
  'social-links': {
    title: 'Social links',
    table: 'social_links',
    readLabel: 'platform_name',
    fields: [
      { name: 'platform_name', label: 'Platform name', type: 'text', required: true },
      { name: 'profile_url', label: 'Profile URL', type: 'url', required: true },
      { name: 'platform_icon', label: 'Platform icon', type: 'text' },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'is_visible', label: 'Visible publicly', type: 'checkbox' },
    ],
  },
  settings: {
    title: 'Website settings',
    table: 'site_settings',
    singleton: true,
    readLabel: 'website_title',
    fields: [
      { name: 'website_title', label: 'Website title', type: 'text' },
      { name: 'website_description', label: 'Website description', type: 'textarea', full: true },
      { name: 'favicon_url', label: 'Favicon', type: 'media' },
      { name: 'website_logo_url', label: 'Website logo', type: 'media' },
      { name: 'default_seo_title', label: 'Default SEO title', type: 'text' },
      { name: 'default_seo_description', label: 'Default SEO description', type: 'textarea', full: true },
      { name: 'open_graph_image_url', label: 'Open Graph image', type: 'media' },
      { name: 'footer_content', label: 'Footer content', type: 'textarea', full: true },
      { name: 'copyright_text', label: 'Copyright text', type: 'text' },
      { name: 'navigation_config', label: 'Navigation configuration (JSON array)', type: 'json', full: true },
      { name: 'contact_form_available', label: 'Contact form available', type: 'checkbox' },
    ],
  },
}
