import Request from '@/api/lib/request';
import qs from 'qs';

let storageRequest = new Request();

export default {
    getCapacityList(userName = '', page, rows) {
        let url = '/vue/capacity/getCapacityList?userName=' + userName + '&page=' + page + '&rows=' + rows;
        return storageRequest.get(url);
    },
    updateCapacity(storageCapacity = {}) {
        return storageRequest.post('/vue/capacity/updateCapacity', qs.stringify(storageCapacity));
    },
    getCapacityInfo(id = '') {
        var formData = new FormData();
        formData.append('id', id);
        return storageRequest.post('/vue/capacity/getCapacityInfo', formData);
    },
    getCapacitySize() {
        return storageRequest.post('/vue/capacity/getCapacitySize');
    },
    // 获取上传大小限制（后台按 fileType 分别存储，返回字节）
    // fileType：my=我的文件、dept=部门文件、public=公共文件、report=文件上报
    getUploadLimit(fileType = 'my') {
        return storageRequest.post('/vue/uploadLimit/getUploadLimit', qs.stringify({ fileType: fileType }));
    },
    // 保存上传大小限制，fileType 为文件列表类型，uploadSize 单位：字节
    updateUploadLimit(fileType = 'my', uploadSize = 0) {
        return storageRequest.post(
            '/vue/uploadLimit/updateUploadLimit',
            qs.stringify({ fileType: fileType, uploadSize: uploadSize })
        );
    }
};
