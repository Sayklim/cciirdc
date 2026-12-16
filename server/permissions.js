// Single place that says who may do what. Roles: admin, editor, guest (read-only).
// Whether editors may publish is an institutional decision: set EDITORS_CAN_PUBLISH=true to let them.
const config = require('./config');

const MATRIX = {
    'content.create':          ['admin', 'editor'],
    'content.edit_unpublished': ['admin', 'editor'],
    'content.edit_published':  ['admin'],
    'content.publish':         ['admin'],
    'content.delete':          ['admin'],   // move to trash
    'content.restore':         ['admin'],   // from trash or from a version
    'content.purge':           ['admin'],   // delete forever
    'content.history':         ['admin', 'editor'],
    'settings.edit':           ['admin'],   // home, about, contact, footer, brand pages (headers: see validators.CONTENT_KEYS)
    'media.upload':            ['admin', 'editor'],
    'media.manage':            ['admin', 'editor'],
    'media.delete':            ['admin'],
    'messages.read':           ['admin', 'editor'],
    'messages.delete':         ['admin'],
    'feedback.read':           ['admin', 'editor'],
    'feedback.delete':         ['admin'],
    'users.manage':            ['admin'],
    'audit.read':              ['admin'],
};
if (config.editorsCanPublish) {
    MATRIX['content.edit_published'] = ['admin', 'editor'];
    MATRIX['content.publish'] = ['admin', 'editor'];
}

const can = (role, permission) => (MATRIX[permission] || []).includes(role);
const forRole = (role) => Object.fromEntries(Object.keys(MATRIX).map((p) => [p, can(role, p)]));

module.exports = { MATRIX, can, forRole };
