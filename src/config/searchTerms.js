/**
 * Editable fresher-focused UAE / Gulf target role groups.
 */
const IT_SUPPORT = [
    'IT Support',
    'IT Helpdesk',
    'Service Desk',
    'Desktop Support',
    'Technical Support Engineer',
    'IT Technician',
    'Junior Network Support',
    'IT Support Trainee',
];

const WEB = [
    'Junior Web Developer',
    'Frontend Developer',
    'Node.js Developer',
    'Full Stack Developer',
    'WordPress Developer',
    'Graduate Software Engineer',
];

const NON_IT = [
    'Sales Executive',
    'Business Development',
    'Customer Service',
    'Admin Coordinator',
    'Procurement Officer',
    'Merchandiser',
    'Export Sales',
    'E-commerce Executive',
];

module.exports = {
    IT_SUPPORT,
    WEB,
    IT: [...IT_SUPPORT, ...WEB],
    NON_IT,
    DEFAULT_LOCATION: 'Dubai, UAE',
};
