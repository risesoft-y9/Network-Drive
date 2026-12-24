import Request from '@/api/lib/request';

var storageRequest = new Request();

export default {
    share(fileNodeIdArr = [], orgUnitIdArr = []) {
        var formData = new FormData();
        formData.append('fileNodeIds', fileNodeIdArr.join());
        formData.append('orgUnitIds', orgUnitIdArr.join());
        return storageRequest.post('/api/fileNodeShare/share', formData);
    },
    publicTo(fileNodeIdArr = [], orgUnitIdArr = []) {
        var formData = new FormData();
        formData.append('fileNodeIds', fileNodeIdArr.join());
        formData.append('orgUnitIds', orgUnitIdArr.join());
        return storageRequest.post('/api/fileNodeShare/publicTo', formData);
    },
    cancelShare(fileNodeIdArr = []) {
        return storageRequest.delete('/api/fileNodeShare', {
            params: {
                fileNodeIds: fileNodeIdArr.join()
            }
        });
    },
    list() {
        var url = '/api/fileNodeShare/myList';
        return storageRequest.get(url);
    },
    getFilePublicRecord(fileId, page, rows) {
        var url = '/api/fileNodeShare/getFilePublicRecord?fileId=' + fileId + '&page=' + page + '&rows=' + rows;
        return storageRequest.get(url);
    },
    deletePublic(publicIdArr = []) {
        return storageRequest.delete('/api/fileNodeShare/deletePublic', {
            params: {
                publicIds: publicIdArr.join()
            }
        });
    }
};
