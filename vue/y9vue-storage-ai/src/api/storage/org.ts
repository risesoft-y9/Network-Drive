import Request from '@/api/lib/request';

var storageRequest = new Request();

export default {
    getOrganization() {
        var url = '/api/org/getOrganization';
        return storageRequest.get(url);
    },
    getTree(id, name) {
        var url = '/api/org/getTree?id=' + id + '&name=' + name;
        return storageRequest.get(url);
    },
    getSearchTree(params) {
        var url = '/api/org/getTree?id=' + params.id + '&name=' + params.name;
        return storageRequest.get(url);
    },
    getPositionList() {
        var url = '/api/org/getPositionList';
        return storageRequest.get(url);
    },
    checkManager() {
        var url = '/api/org/checkManager';
        return storageRequest.get(url);
    }
};
