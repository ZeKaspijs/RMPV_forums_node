export function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}


export function roleBadge(role) { // Set badge design for roles.
    switch (role) {
        case 'admin':
            var design = '<span class="badge bg-danger">Admin</span>';
            break;

        default:
            var design = '<span class="badge bg-secondary">User</span>';
            break;
    }
    return design;
}


export function slugify(postName) { // Set post or category title as slug so we can navigate using them.
    // Convert to lowercase
    postName = postName.toLowerCase();
    // Replace spaces and underscores with hyphens
    postName = postName.replace(/[\s_]+/g, '-');
    // Remove non-alphanumeric characters (except for hyphens)
    postName = postName.replace(/[^a-z0-9-]/g, '');
    // Remove leading or trailing hyphens
    postName = postName.replace(/^-+|-+$/g, '');

    return postName;
}
