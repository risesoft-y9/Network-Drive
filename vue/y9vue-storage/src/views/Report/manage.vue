<template>
    <y9Card :showHeader="true" :showHeaderSplit="false" :headerPadding="false">
        <template #header>
            <div class="toolbar">
            <div class="toolbar-left">
                <el-button
                    :size="fontSizeObj.buttonSize"
                    :style="{ fontSize: fontSizeObj.baseFontSize }"
                    class="global-btn-main"
                    type="primary"
                    v-on:click="addFile"
                    ><i class="ri-upload-cloud-2-line"></i>{{ $t('上传') }}</el-button
                    >
                <el-button-group>
                    <el-button
                        v-if="!fileNodeType && roleType === 'manage'"
                        :size="fontSizeObj.buttonSize"
                        :style="{ fontSize: fontSizeObj.baseFontSize }"
                        class="global-btn-second"
                        plain
                        v-on:click="createFolder"
                    >
                        <i class="ri-folder-add-line"></i>{{ $t('新建文件夹') }}
                    </el-button>
                    <el-button
                        v-if="multipleSelection.length"
                        :size="fontSizeObj.buttonSize"
                        :style="{ fontSize: fontSizeObj.baseFontSize }"
                        class="global-btn-second"
                        plain
                        v-on:click="download"
                    >
                        <i class="ri-download-2-line"></i>{{ $t('下载') }}
                    </el-button>
                    <el-button
                        v-if="multipleSelection.length && roleType === 'manage'"
                        :disabled="notCurrentSelectedOwner"
                        :size="fontSizeObj.buttonSize"
                        :style="{ fontSize: fontSizeObj.baseFontSize }"
                        class="global-btn-second"
                        plain
                        v-on:click="deleteSelect"
                    >
                        <i class="ri-delete-bin-line"></i> {{ $t('删除') }}
                    </el-button>
                    <el-button
                        :size="fontSizeObj.buttonSize"
                        :style="{ fontSize: fontSizeObj.baseFontSize }"
                        class="global-btn-second"
                        plain
                        @click="refresh"
                        ><i class="ri-refresh-line"></i>{{ $t('刷新') }}
                    </el-button>
                    <!-- "移动到/重命名"收进"更多"下拉（与文件上报/我的文件/部门文件保持一致） -->
                    <el-dropdown v-if="multipleSelection.length && roleType === 'manage'">
                        <el-button
                            :size="fontSizeObj.buttonSize"
                            :style="{ fontSize: fontSizeObj.baseFontSize }"
                            class="global-btn-second"
                            plain
                        >
                            <i class="ri-more-line"></i>{{ $t('更多') }}
                        </el-button>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item :disabled="notCurrentSelectedOwner" @click="move">
                                    <i class="ri-login-box-line"></i> {{ $t('移动到') }}
                                </el-dropdown-item>
                                <el-dropdown-item
                                    v-if="multipleSelection.length === 1"
                                    :disabled="notCurrentSelectedOwner"
                                    @click="renameOutBtn"
                                >
                                    <i class="ri-edit-2-line"></i>{{ $t('重命名') }}
                                </el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </el-button-group>
            </div>
            <div class="toolbar-right">
                <el-form :inline="true" class="query-form">
                    <el-form-item>
                        <el-input
                            v-model="searchKey"
                            :placeholder="$t('输入文件名搜索')"
                            class="search-input global-btn-second"
                            clearable
                        >
                        </el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-date-picker
                            v-model="selectedDate"
                            :end-placeholder="$t('结束时间')"
                            :range-separator="$t('至')"
                            :shortcuts="shortcuts"
                            :start-placeholder="$t('开始时间')"
                            :teleported="false"
                            format="YYYY-MM-DD"
                            type="daterange"
                            value-format="YYYY-MM-DD"
                            @change="selectdDate()"
                        ></el-date-picker>
                    </el-form-item>
                    <!-- 排序按钮已注释（按需恢复）
                    <el-form-item>
                        <el-dropdown>
                            <span class="el-dropdown-link">
                                <el-button
                                    :size="fontSizeObj.buttonSize"
                                    :style="{ fontSize: fontSizeObj.baseFontSize }"
                                    class="global-btn-second"
                                    ><i class="ri-arrow-up-down-line"></i>{{ $t('排序') }}</el-button
                                >
                            </span>
                            <template #dropdown>
                                <el-dropdown-menu>
                                    <el-dropdown-item>
                                        <el-radio
                                            v-model="orderProp"
                                            label="FILE_NAME"
                                            @click.native="changeOrder($event, 'FILE_NAME')"
                                            >{{ $t('文件名') }}
                                        </el-radio>
                                    </el-dropdown-item>
                                    <el-dropdown-item>
                                        <el-radio
                                            v-model="orderProp"
                                            label="FILE_SIZE"
                                            @click.native="changeOrder($event, 'FILE_SIZE')"
                                            >{{ $t('文件大小') }}
                                        </el-radio>
                                    </el-dropdown-item>
                                    <el-dropdown-item>
                                        <el-radio
                                            v-model="orderProp"
                                            label="CREATE_TIME"
                                            @click.native="changeOrder($event, 'CREATE_TIME')"
                                            >{{ $t('创建时间') }}
                                        </el-radio>
                                    </el-dropdown-item>
                                </el-dropdown-menu>
                            </template>
                        </el-dropdown>
                    </el-form-item>
                    -->
                </el-form>
                <el-button
                    class="global-btn-second"
                    :size="fontSizeObj.buttonSize"
                    :style="{ fontSize: fontSizeObj.baseFontSize }" @click="searchTagTable"
                    ><i class="ri-search-line"></i>{{ $t('查询') }}</el-button>
                <el-button
                    class="global-btn-second"
                    :size="fontSizeObj.buttonSize"
                    :style="{ fontSize: fontSizeObj.baseFontSize }" @click="resetSearch"
                    ><i class="ri-reset-left-line"></i>{{ $t('重置') }}</el-button>
            </div>
        </div>
        </template>
        <div class="nav">
            <div class="location">
                {{ $t('所在目录') }}：<span @click="backSuperior">{{ backSign }}</span>
                <span
                    v-for="file in recursiveToRootFileNodeList"
                    v-bind:key="file.id"
                    v-bind:title="file.name"
                    @click="subList(file)"
                >
                    {{ $t(file.name) }}
                </span>
            </div>
        </div>
        <el-form ref="fileForm" :model="formData" :rules="rules" class="formClass">
            <el-progress
                v-if="uploadLoading"
                :percentage="percentage"
                :show-text="true"
                :stroke-width="18"
                :text-inside="true"
                class="progress"
                status="success"
                type="line"
            ></el-progress>
            <y9Table
                ref="multipleTable"
                v-loading="loading"
                :config="y9TableConfig"
                :element-loading-text="loadingTitle"
                element-loading-background="rgba(0, 0, 0, 0.8)"
                element-loading-spinner="el-icon-loading"
                @on-change="handleSelectionChange"
                @row-click="selectRow"
                @select-all="selectAll"
            >
                <template #name="{ row, column, index }">
                    <!-- @click.stop：重命名编辑态下，点击输入框/保存/取消按钮不冒泡到 tr，
                         避免触发 row-click(selectRow) 把该行勾选状态切换掉 -->
                    <el-form-item v-if="editIndex === index" prop="name" @click.stop>
                        <FileNameWithIcon :file-node="row" :opt-type="optSign" />
                        <el-input
                            ref="nameSign"
                            v-model="formData.name"
                            clearable
                            style="width: 20vw; margin-left: 15px"
                            @keyup.enter.native="saveData(fileForm)"
                        />
                        <el-button
                            :size="fontSizeObj.buttonSize"
                            :style="{ fontSize: fontSizeObj.baseFontSize }"
                            class="global-btn-main"
                            style="margin-left: 14px"
                            type="primary"
                            @click="saveData(fileForm)"
                            ><i class="ri-check-line"></i
                        ></el-button>
                        <el-button
                            :size="fontSizeObj.buttonSize"
                            :style="{ fontSize: fontSizeObj.baseFontSize }"
                            class="global-btn-second"
                            plain
                            @click="cancalData(fileForm)"
                            ><i class="ri-close-line"></i
                        ></el-button>
                    </el-form-item>
                    <el-row v-else @mouseenter="titleHover(row.id)" @mouseleave="titleLeave(row.id)">
                        <el-col :span="18" class="fileName">
                            <FileNameWithIcon :file-node="row" @fileClick="openFile(row)" @folderClick="subList" />
                        </el-col>
                        <el-col :span="6">
                            <!-- @click.stop：拦截点击冒泡到 tr，避免触发 row-click(selectRow) 把该行勾选状态切换掉 -->
                            <div v-if="roleType == 'manage' && optButtonShow == row.id" class="optButtonCss" @click.stop >
                                <template v-if="row.filePassword == '' || row.filePassword == null">
                                    <el-tooltip
                                        :content="$t('重命名')"
                                        class="box-item"
                                        effect="light"
                                        placement="top-start"
                                    >
                                        <i class="ri-edit-2-line" @click="renameListBtn(row)"></i>
                                    </el-tooltip>
                                    <el-tooltip
                                        :content="$t('删除')"
                                        class="box-item"
                                        effect="light"
                                        placement="top-start"
                                    >
                                        <i class="ri-delete-bin-line" @click="deleteOne(row.id)"></i>
                                    </el-tooltip>
                                    <el-tooltip
                                        :content="$t('下载')"
                                        class="box-item"
                                        effect="light"
                                        placement="top-start"
                                    >
                                        <i class="ri-download-2-line" @click="downloadFile(row.id)"></i>
                                    </el-tooltip>
                                    <el-tooltip
                                        :content="$t('移动至')"
                                        class="box-item"
                                        effect="light"
                                        placement="top-start"
                                    >
                                        <i class="ri-login-box-line" @click="move"></i>
                                    </el-tooltip>
                                </template>
                                <el-tooltip
                                    v-if="row.fileType == 0 && y9UserInfo.personId == row.userId"
                                    :content="$t('加密')"
                                    class="box-item"
                                    effect="light"
                                    placement="top-start"
                                >
                                    <i class="ri-lock-2-line" @click="setPassword(row)"></i>
                                </el-tooltip>
                            </div>
                        </el-col>
                    </el-row>
                </template>
                <template #fileSize="{ row, column, index }">
                    {{ row.fileSize ? row.fileSize : '-' }}
                </template>
                <template #place="{ row, column, index }">
                    <div v-if="row.filePassword != null && row.filePassword != ''">
                        <el-link v-if="row.parentFileNode" @click="openDecrypt(row)">
                            {{ row.parentFileNode.name }}
                        </el-link>
                        <el-link v-else @click="openDecrypt(row)">{{ $t('全部文件') }}</el-link>
                    </div>
                    <div v-else>
                        <router-link
                            v-if="row.parentFileNode"
                            v-bind:to="{
                                path: '/reportManage/index',
                                query: { parentId: row.parentId, roleType: roleType }
                            }"
                        >
                            {{ row.parentFileNode.name }}
                        </router-link>
                        <router-link v-else to="/reportManage/index">{{ $t('全部文件') }}</router-link>
                    </div>
                </template>
            </y9Table>
        </el-form>
        <y9Dialog v-model:config="dialogConfig">
            <div v-if="dialogConfig.type == 'moveNode'" class="tree-div">
                <selectTree :showHeader="showHeader" :treeApiObj="treeApiObj" @onTreeClick="moveNodeData"></selectTree>
            </div>
            <!-- 视频播放器 -->
            <VideoPlayer v-if="dialogConfig.type == 'video'" :poster="poster" :video_url="fileUrl" />
            <!-- 视频播放器 -->
            <!-- txt,java,js,java,vue,css,xml文件预览-->
            <TextViewer v-if="dialogConfig.type == 'txt'" :fileId="fileId" :fileName="fileName" :fileUrl="fileUrl" />
            <!--音频文件预览-->
            <AudioPlayer v-if="dialogConfig.type == 'mp3'" :audioArray="audioArray" />
            <!--直链-->
            <FileLink v-if="dialogConfig.type == 'link'" :fileObject="fileObject" />
            <!--文件夹加密-->
            <FolderPwd
                v-if="dialogConfig.type == 'FolderPwd'"
                :dialogObj="dialogConfig"
                :fileObject="fileObject"
                :reloadTable="loadList"
            />
            <!--文件夹解密-->
            <DecryptPwd
                v-if="dialogConfig.type == 'DecryptPwd'"
                :dialogObj="dialogConfig"
                :fileObject="fileObject"
                :reloadTable="loadList"
                @openFolder="openFolder"
            />
            <!-- 上传文件组件 -->
            <AddFile v-if="dialogConfig.type == 'AddFile'" ref="addFileRef" :dialogConfig="dialogConfig" :reloadTable="loadList" :parentId="parentId" :listType="listType" />
        </y9Dialog>
    </y9Card>
</template>

<script lang="ts" setup>
    import { ref, onMounted, watch, computed, reactive, toRefs, nextTick } from 'vue';
    import FileApi from '@/api/storage/file';
    import FileNameWithIcon from '@/components/storage/FileNameWithIcon/index.vue';
    import FileLink from '@/components/file/FileLink.vue';
    import FolderPwd from '@/components/storage/Folder/index.vue';
    import DecryptPwd from '@/components/storage/Folder/decrypt.vue';
    import TextViewer from '@/components/file/TextViewer.vue';
    import AudioPlayer from '@/components/file/AudioPlayer.vue';
    import AddFile from '@/components/file/AddFile.vue';
    import FileNodeShareApi from '@/api/storage/fileNodeShare';
    import y9_storage from '@/utils/storage';
    import settings from '@/settings';
    import { useRoute, useRouter } from 'vue-router';
    import { useStorageStore } from '@/store/modules/storageStore';
    import { useSettingStore } from '@/store/modules/settingStore';
    import axios from 'axios';
    import posterImg from '@/assets/images/bg.jpg';
    import { api as viewerApi } from 'v-viewer';
    import { useI18n } from 'vue-i18n';

    const { t } = useI18n();
    // 注入 字体对象
    const fontSizeObj: any = inject('sizeObjInfo') || {};
    const router = useRouter();
    // 获取当前路由
    const currentrRute = useRoute();
    const props = defineProps({
        parentId: {
            require: false,
            type: String
        },
        roleType: {
            require: false,
            type: String
        }
    });
    const upload = ref<UploadInstance>();
    const storageStore = useStorageStore();
    const rules = reactive<FormRules>({
        name: { required: true, message: t('请输入文件夹名称'), trigger: 'blur' }
    });
    //调整表格高度适应屏幕
    const tableHeight = ref(useSettingStore().getWindowHeight - 260 - 15);

    window.onresize = () => {
        return (() => {
            tableHeight.value = useSettingStore().getWindowHeight - 260 - 15;
        })();
    };
    const data = reactive({
        uploadShowBtn: '',
        y9UserInfo: {},
        loadingTitle: '正在加载中......',
        fileObject: {},
        audioArray: [],
        fileId: '',
        fileName: '',
        fileUrl: '',
        poster: '',
        uploadLoading: false,
        percentage: 0,
        backSign: '',
        recordType: '',
        optButtonShow: '',
        buttonMore: false,
        startTime: '',
        endTime: '',
        selectedDate: '',
        listType: 'report',
        sharePersons: [],
        showHeader: false,
        optSign: '',
        fileForm: '',
        isEmptyData: false,
        nameSign: '',
        editIndex: '',
        formData: { id: '', parentId: '', name: '' },
        multipleTable: '',
        notCurrentSelectedOwner: false,
        recursiveToRootFileNodeList: [],
        orderProp: 'CREATE_TIME',
        orderAsc: true,
        searchKey: '',
        multipleSelection: [],
        loading: false,
        moveFileIds: [],
        editFileNode: {},
        treeSelectedData: {},
        treeApiObj: {
            //tree接口对象
            topLevel: () => {
                return FileApi.treeFolder('report');
            },
            childLevel: {
                api: FileApi.treePublicFolderById,
                params: {}
            }
        },
        y9TableConfig: {
            //headerBackground: true,
            border: 0,
            height: tableHeight.value,
            pageConfig: false,
            columns: [
                {
                    type: 'selection',
                    width: '55',
                    selectable: (row) => {
                        if (!row.filePassword) {
                            return true;
                        }
                    }
                },
                {
                    title: computed(() => t('文件名')),
                    key: 'name',
                    align: 'left',
                    minWidth: '500',
                    sortable: true,
                    slot: 'name'
                },
                { title: computed(() => t('所有者')), key: 'userName', align: 'left', sortable: true, width: '170' },
                { title: computed(() => t('大小')), key: 'fileSize', width: 'auto', sortable: true, slot: 'fileSize' },
                { title: computed(() => t('创建时间')), key: 'createTime', sortable: true, width: '200' }
            ],
            tableData: []
        },
        dialogConfig: {
            show: false,
            title: '',
            onOkLoading: true,
            onOk: (newConfig) => {
                return new Promise(async (resolve, reject) => {
                    if (treeSelectedData.value) {
                        // 判断要移动到的路径是否为当前目录或其子目录
                        let pathValid = true;
                        for (let i = 0; i < moveFileIds.value.length; i++) {
                            if (moveFileIds.value[i] === treeSelectedData.value.id) {
                                pathValid = false;
                            }
                        }

                        if (pathValid) {
                            FileApi.move(moveFileIds.value, treeSelectedData.value.id).then((res) => {
                                moveFileIds.value = [];
                                ElMessage({ type: res.success ? 'success' : 'error', message: res.msg, offset: 65 });
                                loadList();
                                resolve();
                            });
                        } else {
                            ElMessage({ type: 'error', message: t('不能将文件夹移动到自身及其子目录下'), offset: 65 });
                            reject();
                            return;
                        }
                    } else {
                        ElMessage({ type: 'error', message: t('请先选择要移动到的目录'), offset: 65 });
                        reject();
                        return;
                    }
                });
            },
            visibleChange: (visible) => {
                if (!visible) {
                    treeSelectedData.value = {};
                }
            }
        }
    });

    let {
        uploadShowBtn,
        y9UserInfo,
        y9TableConfig,
        loadingTitle,
        fileObject,
        audioArray,
        poster,
        fileId,
        fileName,
        fileUrl,
        uploadLoading,
        percentage,
        fileForm,
        isEmptyData,
        nameSign,
        editIndex,
        formData,
        multipleTable,
        notCurrentSelectedOwner,
        buttonMore,
        recursiveToRootFileNodeList,
        orderProp,
        orderAsc,
        searchKey,
        multipleSelection,
        loading,
        optSign,
        sharePersons,
        startTime,
        endTime,
        recordType,
        optButtonShow,
        moveFileIds,
        editFileNode,
        dialogConfig,
        showHeader,
        treeSelectedData,
        treeApiObj,
        listType,
        selectedDate,
        backSign
    } = toRefs(data);

    onMounted(() => {
        y9UserInfo.value = y9_storage.getObjectItem('ssoUserInfo');
        loadList();
    });

    computed(() => {
        notCurrentSelectedOwner: () => {
            let owner = true;
            multipleSelection.value.forEach((item) => {
                owner = owner && item.owner;
            });
            return !owner;
        };
    });

    watch(
        () => [props.parentId, props.fileNodeType, props.roleType],
        ([pId, fileNodeType, roleType]) => {
            if (fileNodeType || roleType || pId) {
                loadList();
            }
        },
        {
            deep: true,
            immediate: true
        }
    );

    watch(
        () => searchKey.value,
        (val) => {
            deleteColumn();
            loadList();
        },
        {
            deep: true,
            immediate: true
        }
    );

    function moveNodeData(node) {
        treeSelectedData.value = node;
    }

    function titleHover(id) {
        optButtonShow.value = id;
    }

    function titleLeave(id) {
        if (buttonMore.value) {
            optButtonShow.value = id;
        } else {
            optButtonShow.value = '';
        }
    }

    function deleteColumn() {
        y9TableConfig.value.columns.forEach((item, index) => {
            if (item.key == 'place') {
                y9TableConfig.value.columns.splice(index, 1);
            }
        });
    }

    function selectedNode(nodes) {
        sharePersons.value = nodes;
    }

    // 日期快捷选项：最近3天/本周/本月/最近三个月
    const shortcuts = [
        {
            text: '最近3天',
            value: () => {
                const end = new Date();
                const start = new Date();
                start.setTime(start.getTime() - 3600 * 1000 * 24 * 3);
                return [start, end];
            },
        },
        {
            text: '本周',
            value: () => {
                const end = new Date();
                const start = new Date();
                const day = start.getDay() || 7; // 周日按 7 处理，保证周一为一周起点
                start.setDate(start.getDate() - day + 1);
                start.setHours(0, 0, 0, 0);
                return [start, end];
            },
        },
        {
            text: '本月',
            value: () => {
                const end = new Date();
                const start = new Date(end.getFullYear(), end.getMonth(), 1);
                return [start, end];
            },
        },
        {
            text: '最近三个月',
            value: () => {
                const end = new Date();
                const start = new Date();
                start.setMonth(start.getMonth() - 3);
                return [start, end];
            },
        },
    ];

    // 日期区间变化时同步 startTime/endTime（参考公共文件列表）
    const selectdDate = () => {
        startTime.value = selectedDate.value ? selectedDate.value[0] : '';
        endTime.value = selectedDate.value ? selectedDate.value[1] : '';
    };

    function refresh() {
        selectedDate.value = '';
        startTime.value = '';
        endTime.value = '';
        searchKey.value = '';
        loadList();
    }

    function searchTagTable() {
        loadList();
    }

    function resetSearch() {
        searchKey.value = '';
        selectedDate.value = '';
        startTime.value = '';
        endTime.value = '';
        loadList();
    }

    function selectRow(row, column, event) {
        if (row.id != '') {
            if (!row.filePassword) {
                multipleTable.value.elTableRef.toggleRowSelection(row);
            }
        } else {
            multipleTable.value.elTableRef.clearSelection();
        }
    }

    function selectAll(selection) {
        console.log('multipleSelection.value', multipleSelection.value);
    }

    function handleSelectionChange(id, data) {
        multipleSelection.value = data;
    }

    function loadList() {
        loading.value = true;
        if (orderProp.value == 'CREATE_TIME') {
            orderAsc.value = false;
        }
        deleteColumn();
        if (searchKey.value != '') {
            y9TableConfig.value.columns.push({
                title: computed(() => t('所在目录')),
                key: 'place',
                width: '150',
                slot: 'place'
            });
        }

        FileApi.list(props.parentId, searchKey.value,'', '', listType.value, orderProp.value, orderAsc.value, startTime.value, endTime.value).then(
            (res) => {
                loading.value = false;
                y9TableConfig.value.tableData = res.data.subFileNodeList;
                recursiveToRootFileNodeList.value = res.data.recursiveToRootFileNodeList;
            }
        );
    }

    function subList(row) {
        if (row.filePassword != '' && row.filePassword != null) {
            fileObject.value = row;
            Object.assign(dialogConfig.value, {
                show: true,
                width: '25%',
                title: computed(() => t('文件夹解密')),
                type: 'DecryptPwd',
                showFooter: false
            });
        } else {
            router.push({ path: '/reportManage/index', query: { parentId: row.id, roleType: props.roleType } });
        }
        backSign.value = t('返回上一级');
        if (row.id == 'report') {
            backSign.value = '';
        }
    }

    function addFile() {
        if (props.parentId == 'report') {
            ElMessage({ type: 'info', message: t('请先创建文件夹或者点击进入文件夹进行上传操作！'), offset: 65 });
            return;
        } else {
            Object.assign(dialogConfig.value, {
                show: true,
                width: '30%',
                title: computed(() => t('文件上传')),
                type: 'AddFile',
                showFooter: false
            });
        }
    }

    function openDecrypt(row) {
        fileObject.value = row;
        Object.assign(dialogConfig.value, {
            show: true,
            width: '25%',
            title: computed(() => t('文件夹解密')),
            type: 'DecryptPwd',
            showFooter: false
        });
    }

    function openFolder(row) {
        router.push({ path: '/reportManage/index', query: { parentId: row.id, roleType: props.roleType } });
        backSign.value = t('返回上一级');
        if (row.id == 'report') {
            backSign.value = '';
        }
    }

    async function backSuperior() {
        let res = await FileApi.getNetParentId(props.parentId);
        if (res.data != null) {
            if (res.data.parentId == 'report') {
                backSign.value = '';
            } else {
                backSign.value = t('返回上一级');
            }
            router.push({
                path: '/reportManage/index',
                query: { parentId: res.data.parentId, roleType: props.roleType }
            });
        }
    }

    function openFile(row) {
        let typeName = '',
            isShow = true,
            showMsg = false;
        fileUrl.value = encodeURI(row.fileUrl);
        fileName.value = row.name;
        fileId.value = row.fileStoreId;
        let docType = 'doc,docx,xls,xlsx,ppt,pptx,pdf';
        let txtType = 'txt,js,vue,java,css,scss,xml,ts,html,htm,json';

        if (row.fileType == 1) {
            isShow = false;
            viewerApi({
                images: [row.fileUrl]
            });
        } else if (row.fileType == 2) {
            if (docType.indexOf(row.fileSuffix) != -1) {
                isShow = false;
                showMsg = false;
                window.open(
                    encodeURI(
                        row.previewUrl +
                            '?access_token=' +
                            y9_storage.getObjectItem(settings.siteTokenKey, 'access_token')
                    ),
                    '_blank'
                );
            } else if (txtType.indexOf(row.fileSuffix) != -1) {
                typeName = 'txt';
            } else {
                isShow = false;
                showMsg = true;
            }
        } else if (row.fileType == 3) {
            poster.value = posterImg;
            typeName = 'video';
        } else if (row.fileType == 4) {
            audioArray.value.push({ name: fileName.value, url: fileUrl.value });
            typeName = 'mp3';
        } else {
            isShow = false;
            showMsg = true;
        }
        if (showMsg) {
            ElMessage({ type: 'info', message: t('该文件不支持预览！请下载到本地查看。'), offset: 65 });
        }
        Object.assign(dialogConfig.value, {
            show: isShow,
            width: '60%',
            title: computed(() => t(row.name)),
            type: computed(() => t(typeName)),
            showFooter: false
        });
    }

    function download() {
        var IdArr = multipleSelection.value.map((item) => item.id);
        window.open(
            import.meta.env.VUE_APP_CONTEXT +
                'api/fileNode/downloadFile?ids=' +
                IdArr.join() +
                '&positionId=' +
                storageStore.currentPositionId +
                '&access_token=' +
                y9_storage.getObjectItem(settings.siteTokenKey, 'access_token'),
            '_blank'
        );
    }

    function downloadFile(id) {
        var IdArr = [];
        IdArr.push(id);
        window.open(
            import.meta.env.VUE_APP_CONTEXT +
                'api/fileNode/downloadFile?ids=' +
                IdArr.join() +
                '&positionId=' +
                storageStore.currentPositionId +
                '&access_token=' +
                y9_storage.getObjectItem(settings.siteTokenKey, 'access_token'),
            '_blank'
        );
    }

    function deleteSelect() {
        var idArr = multipleSelection.value.map((item) => item.id);
        logicDelete(idArr);
    }

    function deleteOne(id) {
        let ids = [];
        ids.push(id);
        logicDelete(ids);
    }

    function logicDelete(ids) {
        ElMessageBox.confirm(t('确认要把所选文件放入回收站吗？删除的文件可通过回收站还原'), t('提示'), {
            confirmButtonText: t('确定'),
            cancelButtonText: t('取消'),
            type: 'info'
        })
            .then(() => {
                FileApi.delete(ids).then((res) => {
                    ElMessage({ type: res.success ? 'success' : 'error', message: res.msg, offset: 65 });
                    loadList();
                });
            })
            .catch(() => {
                ElMessage({ type: 'info', message: t('已取消操作'), offset: 65 });
            });
    }

    function changeOrder(e, order) {
        if (e.target.tagName === 'INPUT') return;
        if (orderProp.value === order) {
            orderAsc.value = !orderAsc.value;
        } else {
            orderAsc.value = true;
        }
        orderProp.value = order;
        loadList();
    }

    function setPassword(row) {
        fileObject.value = row;
        Object.assign(dialogConfig.value, {
            show: true,
            width: '25%',
            title: computed(() => t('文件夹加密')),
            type: 'FolderPwd',
            showFooter: false
        });
    }

    function createFolder() {
        for (let i = 0; i < y9TableConfig.value.tableData.length; i++) {
            if (y9TableConfig.value.tableData[i].id == '') {
                isEmptyData.value = true;
            }
        }
        if (!isEmptyData.value) {
            editIndex.value = 0;
            y9TableConfig.value.tableData.unshift({ id: '', typeName: '' });
            formData.value.id = '';
            formData.value.name = '';
            formData.value.type = '';
            nextTick(() => {
                nameSign.value.focus();
                nameSign.value.select();
            });
        }
        optSign.value = 'add';
    }

    function cancalData(fileForm) {
        editIndex.value = '';
        formData.value.name = '';
        formData.value.type = '';
        fileForm.resetFields();
        for (let i = 0; i < y9TableConfig.value.tableData.length; i++) {
            if (y9TableConfig.value.tableData[i].id == '') {
                y9TableConfig.value.tableData.splice(i, 1);
            }
        }
        isEmptyData.value = false;
    }

    function saveData(form) {
        if (!form) return;
        form.validate((valid) => {
            if (valid) {
                if (optSign.value == 'add') {
                    formData.value.id = props.id;
                    formData.value.parentId = props.parentId;
                    formData.value.listType = listType.value;
                }

                FileApi.saveFileNode(formData.value).then((res) => {
                    let msg = '文件夹创建成功';
                    if (optSign.value == 'rename') {
                        msg = '文件夹重命名成功';
                        if (formData.value.fileType != 0) {
                            msg = '文件重命名成功';
                        }
                    }
                    ElMessage({ type: res.success ? 'success' : 'error', message: t(msg), offset: 65 });
                    editIndex.value = '';
                    isEmptyData.value = false;
                    loadList();
                });
            }
        });
    }

    function move() {
        moveFileIds.value = multipleSelection.value.map((item) => item.id);
        Object.assign(dialogConfig.value, {
            show: true,
            width: '30%',
            title: computed(() => t('文件移动')),
            okText: computed(() => t('移动')),
            type: 'moveNode',
            showFooter: true
        });
    }

    function renameOutBtn() {
        editFileNode.value = multipleSelection.value[0];
        rename(editFileNode.value);
    }

    function renameListBtn(row) {
        rename(row);
    }

    function rename(row) {
        let index = 0;
        for (let i = 0; i < y9TableConfig.value.tableData.length; i++) {
            if (y9TableConfig.value.tableData[i].id == row.id) {
                index = i;
            }
        }
        editIndex.value = index;
        formData.value.id = row.id;
        formData.value.name = row.name;
        formData.value.parentId = row.parentId;
        optSign.value = 'rename';
        nextTick(() => {
            nameSign.value.focus();
            nameSign.value.select();
        });
    }
</script>

<style lang="scss" scoped>
    @import '@/theme/global.scss';

    .formClass .el-form-item--default {
        margin-bottom: 0px;
    }

    .formClass .el-form-item {
        margin-bottom: 0px;
    }

    .fileName {
        position: relative;
        overflow: hidden;
        text-overflow: ellipsis;
        vertical-align: middle;
        white-space: nowrap;
        cursor: pointer;
    }

    .formClass {
        :deep(.el-form-item__error) {
            color: var(--el-color-danger);
            font-size: 12px;
            line-height: 1;
            padding-top: 2px;
            position: relative;
            top: 0%;
            left: 2%;
        }

        :deep(.el-table) {
            .el-table__body {
                .el-table__row:hover {
                    td {
                        border-left: 0px;
                        border-right: 0px;
                        background-color: var(--el-color-primary-light-9);
                    }
                }

                .global-btn-main i {
                    color: var(--el-color-white);
                }
            }
        }
    }

    .optButtonCss {
        i {
            color: var(--el-color-primary) !important;
        }
    }

    .optButtonCss i {
        color: var(--el-color-primary);
        font-size: 20px;
        margin-left: 15px;
    }

    :deep(.y9-dialog-content) {
        padding: 15px !important;
    }

    :deep(.y9-dialog-header-title) {
        font-size: v-bind('fontSizeObj.mediumFontSize') !important;
    }

    :deep(.el-form-item) {
        display: inline-flex;
        vertical-align: middle;
        margin-right: 10px;
        margin-bottom: 0px;
    }

    // 查询区间距与公共文件列表一致：form-item 无右边距，靠搜索框自身 mr10；
    // 日期选择器不设右边距，其与查询按钮的间距由 .toolbar-right 的 gap 提供
    :deep(.query-form .el-form-item) {
        margin-right: 0px;
    }
    :deep(.query-form .el-input) {
        margin-right: 10px;
    }

    :deep(.aplayer-fixed) {
        position: relative !important;
        padding: 0px 360px;
    }

    :deep(.aplayer-body) {
        position: relative !important;
    }

    :deep(.el-date-editor--daterange) {
        width: 250px;
    }

    :deep(.el-table__cell .cell) {
        padding-left: 0px;
    }

    :deep(.el-table-column--selection .cell) {
        padding-left: 12px;
        padding-right: 12px;
    }

    :deep(.el-table__inner-wrapper::before) {
        height: 0px;
    }

    :deep(.y9-card-content){
        padding: 0px 15px !important;
    }

    :deep(.el-dropdown) {
        line-height: 25px;
    }

    .tree-div {
        height: 335px;
        overflow-y: auto;
        padding: 10px;
        border: 1px solid #f2f2f2;
    }

    .toolbar:after {
        clear: both;
        content: '';
        display: block;
    }

    .toolbar-left {
        float: left;
        display: flex;
        align-items: center;
    }

    .toolbar-right {
        /* display: inline-block; */
        float: right;

        :deep(.el-date-editor--daterange) {
            width: 14vw;
            .el-range__icon,
            .el-range-input,
            .el-range-separator {
                font-size: v-bind('fontSizeObj.baseFontSize');
            }
        }
    }

    .search-input {
        width: 250px;
        margin-right: 10px;
    }

    .upload-div {
        display: inline-block;
        margin-right: 10px;
    }

    .nav {
        font-size: 14px;
        padding: 5px 0 11px 0;
    }

    .back {
        display: inline-block;
    }

    .back span:first-child {
        color: var(--el-color-primary);
        cursor: pointer;
    }

    .back .divider {
        margin-left: 10px;
        margin-right: 10px;
    }

    .location {
        display: inline-block;
    }

    .location span {
        color: var(--el-color-primary);
        cursor: pointer;
        margin-right: 5px;
    }

    .location span:after {
        content: ' >';
    }

    .location span:last-child {
        color: black;
    }
    :deep(.el-button) {
        min-width: 32px;
        font-size: 12px;
        height: $btnHeight;
        line-height: $btnHeight;
        box-shadow: $boxShadow;
        padding: 0.3vw;

        i {
            margin-right: 4px;
        }
    }

    .toolbar {
    padding: 15px 0px;
    background: white;
    box-shadow: 0 0.1px 0.2px rgba(0, 0, 0, 0.1);
  
  .toolbar-left {
    float: left;
    display: flex;
    align-items: center;
    gap: 5px;
    padding-left: 15px;
    
    .el-button {
      transition: all 0.3s ease;
      padding: 10px 10px;
      
      &:hover {
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
      }
    }
  }
  
  .toolbar-right {
    float: right;
    display: flex;
    align-items: center;
    gap: 10px;
    padding-right: 15px;


    
    .el-button {
      transition: all 0.3s ease;
      box-shadow: 2px 2px 2px 1px rgba(0, 0, 0, 0.06);
      margin-left: 0px;
      
      &:hover {
        //box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
      }
    } 
  }
}

:deep(.toolbar-right .el-dropdown) {
  outline: none !important;
  
  .el-button {
    outline: none !important;
    box-shadow: 2px 2px 2px 1px rgba(0, 0, 0, 0.06);
    
    &:focus,
    &:focus-visible,
    &:active,
    &:hover {
      outline: none !important;
      border-color: #dcdfe6 !important;
      box-shadow: none !important;
    }
    
    &:hover {
      border-color: #586cb1 !important;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15) !important;
    }
  }
  
  &:focus,
  &:focus-within,
  &:focus-visible,
  &:hover {
    outline: none !important;
  }
}
</style>
