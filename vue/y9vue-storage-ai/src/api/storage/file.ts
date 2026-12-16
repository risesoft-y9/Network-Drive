/*
 * @Author: yihong yihong@risesoft.net
 * @Date: 2025-12-29 10:29:30
 * @LastEditors: yihong yihong@risesoft.net
 * @LastEditTime: 2026-07-15 16:49:29
 * @FilePath: \y9-vue\y9vue-storage\src\api\storage\file.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 * 
 */
import Request from '@/api/lib/request';
import qs from 'qs';

var storageRequest = new Request();
export default {
    treeFolder(parentId) {
        var url = '/api/fileNode/topFolder?parentId=' + parentId;
        return storageRequest.get(url);
    },
    treeFolderById(params) {
        var url = '/api/fileNode/listFolder?id=' + params.parentId;
        return storageRequest.get(url);
    },
    treePublicFolderById(params) {
        var url = '/api/fileNode/listPublicFolder?id=' + params.parentId;
        return storageRequest.get(url);
    },
    list(id = '', searchName = '',tagIds = '', fileNodeType, listType, orderProp, orderAsc) {
        var url =
            '/api/fileNode/list?id=' +
            id +
            '&searchName=' +
            searchName +
            '&tagIds=' +
            tagIds +
            '&fileNodeType=' +
            fileNodeType +
            '&listType=' +
            listType +
            '&orderProp=' +
            orderProp +
            '&orderAsc=' +
            orderAsc;
        return storageRequest.get(url);
    },
    publicList(id = '', searchName = '',tagIds = '',  fileNodeType, startTime, endTime, listType, orderProp, orderAsc) {
        var url =
            '/api/fileNode/publicList?id=' +
            id +
            '&searchName=' +
            searchName +
            '&tagIds=' +
            tagIds +
            '&startTime=' +
            startTime +
            '&endTime=' +
            endTime +
            '&fileNodeType=' +
            fileNodeType +
            '&listType=' +
            listType +
            '&orderProp=' +
            orderProp +
            '&orderAsc=' +
            orderAsc;
        return storageRequest.get(url);
    },
    manageList(id = '', searchName = '',tagIds = '', fileNodeType, startTime, endTime, listType, orderProp, orderAsc) {
        var url =
            '/api/fileNode/manageList?id=' +
            id +
            '&searchName=' +
            searchName +
            '&tagIds=' +
            tagIds +
            '&startTime=' +
            startTime +
            '&endTime=' +
            endTime +
            '&fileNodeType=' +
            fileNodeType +
            '&listType=' +
            listType +
            '&orderProp=' +
            orderProp +
            '&orderAsc=' +
            orderAsc;
        return storageRequest.get(url);
    },
    sharedList() {
        var url = '/api/fileNode/sharedList';
        return storageRequest.get(url);
    },
    getDownloadRecord(fileId, page, rows) {
        var url = '/api/fileNode/getDownloadRecord?fileId=' + fileId + '&page=' + page + '&rows=' + rows;
        return storageRequest.get(url);
    },
    deletedList() {
        var url = '/api/fileNode/deletedList';
        return storageRequest.get(url);
    },
    saveFileNode(fileNode = {}) {
        return storageRequest.post('/api/fileNode/saveFolder', qs.stringify(fileNode));
    },
    setLinkPwd(id, encryption, linkPassword) {
        return storageRequest.get(
            '/api/fileNode/setLinkPwd?id=' +
                id +
                '&encryption=' +
                encryption +
                '&linkPassword=' +
                encodeURI(linkPassword)
        );
    },
    createLink(params = {}) {
        var formData = new FormData();
        formData.append('fileId', params.fileId);
        formData.append('validPeriod', params.validPeriod);
        formData.append('expireTime', params.expireTime);
        formData.append('linkPassword', encodeURI(params.linkPassword));
        formData.append('linkKey', params.linkKey);
        return storageRequest.post('/api/fileShareLink/createLink',formData);
    },
    checkLink(pwd,linkKey) {
        var formData = new FormData();
        formData.append('pwd', pwd);
        formData.append('linkKey', linkKey);
        return storageRequest.post('/open/link/checkLink', formData);
    },
    myShareLinks() {
        var url = '/api/fileShareLink/myShareLinks';
        return storageRequest.get(url);
    },
    cancelShareLink(idArr = []) {
        var formData = new FormData();
        formData.append('ids', idArr.join());
        return storageRequest.post('/api/fileShareLink/cancelLink', formData);
    },
    get(id) {
        var url = '/api/fileNode/' + id;
        return storageRequest.get(url);
    },
    getNetParentId(id) {
        var url = '/api/fileNode/getNetParentId?id=' + id;
        return storageRequest.get(url);
    },
    delete(ids = []) {
        return storageRequest.delete('/api/fileNode', {
            params: {
                ids: ids.join()
            }
        });
    },
    emptyRecycleBin() {
        return storageRequest.delete('/api/fileNode/emptyRecycleBin');
    },
    permanentlyDelete(ids = []) {
        return storageRequest.delete('/api/fileNode/permanently', {
            params: {
                ids: ids.join()
            }
        });
    },
    restore(idArr = []) {
        var formData = new FormData();
        formData.append('ids', idArr.join());
        return storageRequest.post('/api/fileNode/restore', formData);
    },
    move(idArr = [], targetId = null) {
        var formData = new FormData();
        formData.append('ids', idArr.join());
        formData.append('targetId', targetId);
        return storageRequest.post('/api/fileNode/move', formData);
    },
    upload(file, parentId = '', listType) {
        var formData = new FormData();
        formData.append('file', file);
        formData.append('parentId', parentId);
        formData.append('listType', listType);
        return storageRequest.post('/api/fileNode/uploadFile', formData);
    },
    saveFeedback(id, feedbackReason) {
        var formData = new FormData();
        formData.append('id', id);
        formData.append('feedbackReason', feedbackReason);
        return storageRequest.post('/api/fileNode/saveFeedback', formData);
    },
    getFileText(fileId) {
        return storageRequest.get('/api/fileNode/getFileText?fileStoreId=' + fileId);
    },
    checkPwd(id, tenantId, pwd) {
        var formData = new FormData();
        formData.append('id', id);
        formData.append('tenantId', tenantId);
        formData.append('pwd', pwd);
        return storageRequest.post('/open/link/checkPwd', formData);
    },
    setFolderPassword(fileNode = {}) {
        return storageRequest.post('/api/fileNode/setFolderPassword', qs.stringify(fileNode));
    },
    checkFolderPassword(fileNode = {}) {
        return storageRequest.post('/api/fileNode/checkFolderPassword', qs.stringify(fileNode));
    },
    resetFolderPassword(fileNode = {}) {
        return storageRequest.post('/api/fileNode/resetFolderPassword', qs.stringify(fileNode));
    },
    cancelFolderPassword(fileNode = {}) {
        return storageRequest.post('/api/fileNode/cancelFolderPassword', qs.stringify(fileNode));
    },
    decryptPassword(fileNode = {}) {
        return storageRequest.post('/api/fileNode/decryptPassword', qs.stringify(fileNode));
    },
    setCollect(id) {
        var formData = new FormData();
        formData.append('fileId', id);
        return storageRequest.post('/api/fileNodeCollect/setCollect', formData);
    },
    cancelCollect(id) {
        var formData = new FormData();
        formData.append('fileId', id);
        return storageRequest.post('/api/fileNodeCollect/cancelCollect', formData);
    },
    getCollectList(id = '', searchName = '', listType, orderProp, orderAsc) {
        var url =
            '/api/fileNode/getCollectList?id=' +
            id +
            '&searchName=' +
            searchName +
            '&listType=' +
            listType +
            '&orderProp=' +
            orderProp +
            '&orderAsc=' +
            orderAsc;
        return storageRequest.get(url);
    },
    openCollectFolder(id = '', searchName = '', listType, orderProp, orderAsc) {
        return storageRequest.get('/api/fileNode/openCollectFolder');
    }
};
