<template>
    <div class="system-setting-page">
        <div class="page-inner">
            <!-- 页面头部 -->
            <div class="page-header">
                <div class="header-icon">
                    <i class="ri-settings-3-line"></i>
                </div>
                <div class="header-text">
                    <h2 class="header-title">{{ $t('系统设置') }}</h2>
                    <p class="header-desc">{{ $t('管理系统全局参数与文件上传策略') }}</p>
                </div>
            </div>

            <!-- 上传设置 -->
            <el-card class="setting-card" shadow="never">
                <template #header>
                    <div class="card-header">
                        <span class="card-icon"><i class="ri-upload-cloud-2-line"></i></span>
                        <span class="card-title">{{ $t('上传设置') }}</span>
                    </div>
                </template>

                <el-tabs v-model="activeType" class="type-tabs">
                    <el-tab-pane v-for="item in fileTypes" :key="item.key" :name="item.key">
                        <template #label>
                            <span class="tab-label">
                                <i :class="item.icon"></i>
                                <span>{{ $t(item.label) }}</span>
                                <em v-if="limits[item.key].savedMb" class="tab-value">
                                    {{ limits[item.key].savedMb }} MB
                                </em>
                            </span>
                        </template>

                        <div class="setting-item">
                            <div class="item-info">
                                <div class="item-title">
                                    {{ $t('单文件上传大小限制') }}
                                    <el-tag
                                        v-if="limits[item.key].savedMb"
                                        type="success"
                                        effect="light"
                                        size="small"
                                        class="current-tag"
                                    >
                                        <i class="ri-checkbox-circle-line"></i>
                                        {{ $t('当前生效') }} {{ limits[item.key].savedMb }} MB
                                    </el-tag>
                                </div>
                                <div class="item-desc">
                                    {{ $t('限制单个文件上传的最大体积，保存后立即对所有用户生效') }}
                                </div>
                            </div>

                            <div class="item-control">
                                <el-input-number
                                    v-model="limits[item.key].mb"
                                    :min="1"
                                    :max="10240"
                                    :step="10"
                                    :precision="0"
                                    :disabled="pageLoading"
                                    controls-position="right"
                                    :size="fontSizeObj.buttonSize"
                                    class="size-input"
                                />
                                <span class="unit">MB</span>
                                <div class="btn-group">
                                    <el-button
                                        :size="fontSizeObj.buttonSize"
                                        :style="{ fontSize: fontSizeObj.baseFontSize }"
                                        :disabled="pageLoading"
                                        class="global-btn-second"
                                        @click="resetLimit(item.key)"
                                    >
                                        <i class="ri-restart-line"></i>{{ $t('重置') }}
                                    </el-button>
                                    <el-button
                                        :size="fontSizeObj.buttonSize"
                                        :style="{ fontSize: fontSizeObj.baseFontSize }"
                                        :loading="savingMap[item.key]"
                                        :disabled="pageLoading"
                                        type="primary"
                                        class="global-btn-main"
                                        @click="saveLimit(item.key)"
                                    >
                                        <i class="ri-save-line"></i>{{ $t('保存') }}
                                    </el-button>
                                </div>
                            </div>
                        </div>

                        <!-- 快捷预设 -->
                        <div class="preset-row">
                            <span class="preset-label">{{ $t('快捷设置') }}</span>
                            <el-button
                                v-for="preset in presets"
                                :key="preset"
                                :size="fontSizeObj.buttonSize"
                                :class="{ 'is-active': limits[item.key].mb === preset }"
                                :disabled="pageLoading"
                                class="preset-btn global-btn-second"
                                @click="limits[item.key].mb = preset"
                            >
                                {{ formatSize(preset) }}
                            </el-button>
                        </div>
                    </el-tab-pane>
                </el-tabs>

                <div class="tip-row">
                    <i class="ri-information-line"></i>
                    <span>{{ $t('提示：每个文件列表的上传大小限制相互独立，后台按文件类型分别保存。') }}</span>
                </div>
                <div class="tip-row">
                    <i class="ri-information-line"></i>
                    <span>{{ $t('提示：1 GB = 1024 MB，可设置范围为 1 ~ 10240 MB。') }}</span>
                </div>
            </el-card>
        </div>
    </div>
</template>

<script lang="ts" setup>
    import { inject, onMounted, reactive, ref } from 'vue';
    import CapacityApi from '@/api/storage/capacity';
    import { useI18n } from 'vue-i18n';

    const { t } = useI18n();
    const fontSizeObj: any = inject('sizeObjInfo') || {};

    const MB_SIZE = 1024 * 1024;
    const DEFAULT_MB = 100;

    // 需要单独配置上传大小限制的文件列表；key 与 AddFile 组件传入的 listType 保持一致
    const fileTypes = [
        { key: 'my', label: '我的文件', icon: 'ri-user-line' },
        { key: 'dept', label: '部门文件', icon: 'ri-team-line' },
        { key: 'public', label: '公共文件', icon: 'ri-folders-line' },
        { key: 'report', label: '文件上报', icon: 'ri-folder-upload-line' }
    ];

    const activeType = ref(fileTypes[0].key);
    const pageLoading = ref(false);

    // 每个文件列表一份配置：mb 为编辑中的值，savedMb 为后台已生效的值
    const limits = reactive<Record<string, { mb: number; savedMb: number }>>({});
    const savingMap = reactive<Record<string, boolean>>({});
    fileTypes.forEach((item) => {
        limits[item.key] = { mb: DEFAULT_MB, savedMb: 0 };
        savingMap[item.key] = false;
    });

    const presets = [100, 500, 1024, 2048];

    function formatSize(mb: number) {
        return mb >= 1024 ? `${mb / 1024} GB` : `${mb} MB`;
    }

    // 读取全部文件列表的上传大小限制（后台每种文件类型存一条配置）
    async function loadAllLimits() {
        pageLoading.value = true;
        try {
            await Promise.all(
                fileTypes.map(async (item) => {
                    const res = await CapacityApi.getUploadLimit(item.key);
                    const bytes = res?.data?.uploadSize;
                    const mb = bytes && bytes > 0 ? Math.max(1, Math.round(bytes / MB_SIZE)) : DEFAULT_MB;
                    limits[item.key].mb = mb;
                    limits[item.key].savedMb = mb;
                })
            );
        } catch (e) {
            ElMessage({ type: 'error', message: t('获取上传大小限制失败'), offset: 65 });
        } finally {
            pageLoading.value = false;
        }
    }

    // 恢复到该文件列表已保存的值
    function resetLimit(key: string) {
        limits[key].mb = limits[key].savedMb || DEFAULT_MB;
    }

    // 保存：带上文件类型 + MB 转字节提交后台
    async function saveLimit(key: string) {
        const item = limits[key];
        if (!item.mb || item.mb < 1) {
            ElMessage({ type: 'error', message: t('请输入上传大小限制'), offset: 65 });
            return;
        }
        savingMap[key] = true;
        try {
            const bytes = Math.round(item.mb * MB_SIZE);
            const res = await CapacityApi.updateUploadLimit(key, bytes);
            ElMessage({ type: res.success ? 'success' : 'error', message: res.msg, offset: 65 });
            if (res.success) {
                item.savedMb = item.mb;
            }
        } finally {
            savingMap[key] = false;
        }
    }

    onMounted(() => {
        loadAllLimits();
    });
</script>

<style lang="scss" scoped>
    @import '@/theme/global.scss';

    .system-setting-page {
        width: 100%;
        min-height: 100%;
        padding: 20px;
        box-sizing: border-box;
        background: #fff;
    }

    .page-inner {
        width: 100%;
    }

    /* ---------- 页面头部 ---------- */
    .page-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;

        .header-icon {
            display: flex;
            flex-shrink: 0;
            align-items: center;
            justify-content: center;
            width: 52px;
            height: 52px;
            border-radius: 14px;
            background: linear-gradient(135deg, var(--el-color-primary) 0%, var(--el-color-primary-light-3) 100%);
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);

            i {
                font-size: 26px;
                color: #fff;
            }
        }

        .header-title {
            margin: 0;
            font-size: 22px;
            font-weight: 600;
            color: #303133;
            line-height: 1.3;
        }

        .header-desc {
            margin: 6px 0 0;
            font-size: 13px;
            color: #909399;
        }
    }

    /* ---------- 设置卡片 ---------- */
    .setting-card {
        border: 1px solid #ebeef5;
        border-radius: 14px;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
        transition: box-shadow 0.3s ease;

        &:hover {
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.09);
        }

        :deep(.el-card__header) {
            padding: 16px 20px;
            border-bottom: 1px solid #f0f2f5;
        }

        :deep(.el-card__body) {
            padding: 8px 20px 20px;
        }
    }

    .card-header {
        display: flex;
        align-items: center;
        gap: 10px;

        .card-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 30px;
            height: 30px;
            border-radius: 8px;
            background: var(--el-color-primary-light-9);

            i {
                font-size: 16px;
                color: var(--el-color-primary);
            }
        }

        .card-title {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
        }
    }

    /* ---------- 文件类型选项卡 ---------- */
    .type-tabs {
        :deep(.el-tabs__header) {
            margin-bottom: 10px;
        }

        :deep(.el-tabs__nav-wrap::after) {
            height: 1px;
            background-color: #f0f2f5;
        }

        :deep(.el-tabs__item) {
            height: 48px;
            line-height: 48px;
            font-size: 14px;
        }

        :deep(.el-tabs__content) {
            overflow: visible;
        }
    }

    .tab-label {
        display: inline-flex;
        align-items: center;
        gap: 6px;

        i {
            font-size: 15px;
            vertical-align: -2px;
        }

        .tab-value {
            font-style: normal;
            font-size: 12px;
            color: var(--el-color-primary);
            background: var(--el-color-primary-light-9);
            border-radius: 10px;
            padding: 1px 7px;
            line-height: 1.5;
        }
    }

    /* ---------- 设置项 ---------- */
    .setting-item {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 24px;
        padding: 16px 0 16px;
        border-bottom: 1px dashed #ebeef5;

        .item-info {
            flex: 1;
            min-width: 0;
        }

        .item-title {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
            font-size: 15px;
            font-weight: 500;
            color: #303133;
        }

        .current-tag {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-weight: 400;
        }

        .item-desc {
            margin-top: 6px;
            font-size: 13px;
            color: #909399;
            line-height: 1.6;
        }

        .item-control {
            display: flex;
            align-items: center;
            flex-shrink: 0;
            gap: 10px;
        }

        .size-input {
            width: 150px;
        }

        .unit {
            font-size: 14px;
            color: #606266;
        }

        .btn-group {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-left: 4px;
        }
    }

    /* ---------- 快捷预设 ---------- */
    .preset-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        padding: 16px 0 4px;

        .preset-label {
            margin-right: 4px;
            font-size: 13px;
            color: #909399;
        }

        .preset-btn {
            transition: all 0.25s ease;
        }

        .preset-btn.is-active {
            color: var(--el-color-primary);
            border-color: var(--el-color-primary);
            background: var(--el-color-primary-light-9);
        }
    }

    /* ---------- 提示 ---------- */
    .tip-row {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 12px;
        padding: 10px 12px;
        border-radius: 8px;
        background: var(--el-color-info-light-9);
        font-size: 12px;
        color: #909399;
        line-height: 1.6;

        i {
            font-size: 14px;
            color: var(--el-color-info);
        }
    }

    /* ---------- 窄屏适配 ---------- */
    @media (max-width: 768px) {
        .setting-item {
            flex-direction: column;
            gap: 16px;

            .item-control {
                width: 100%;
                flex-wrap: wrap;
            }
        }
    }
</style>
