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

const WAREHOUSE = [
    'Warehouse Assistant',
    'Storekeeper',
    'Warehouse Helper',
    'Picker Packer',
    'Forklift Operator',
    'Inventory Controller',
    'Dispatch Executive',
];

const DATA_ENTRY = [
    'Data Entry Operator',
    'Data Entry Clerk',
    'Back Office Executive',
    'Document Controller',
    'Order Processing Executive',
];

const ECOM_OPS = [
    'E-commerce Operator',
    'E-commerce Executive',
    'Amazon Account Executive',
    'Noon Seller Executive',
    'Catalog Executive',
    'Online Store Operator',
];

const NON_IT = [
    'Sales Executive',
    'Business Development',
    'Customer Service',
    'Admin Coordinator',
    'Procurement Officer',
    'Merchandiser',
    'Export Sales',
];

module.exports = {
    IT_SUPPORT,
    WEB,
    IT: [...IT_SUPPORT, ...WEB],
    NON_IT: [...NON_IT, ...WAREHOUSE, ...DATA_ENTRY, ...ECOM_OPS],
    WAREHOUSE,
    DATA_ENTRY,
    ECOM_OPS,
    DEFAULT_LOCATION: 'Dubai, UAE',
};
