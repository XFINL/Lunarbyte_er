// 初始化3D矢量地图
// 使用MapLibre GL JS - 开源免费的矢量地图库

(function() {
    'use strict';

    var TOKYO_LNG = 139.6917;
    var TOKYO_LAT = 35.6895;
    var TOKYO_ZOOM = 15;

    function initMap() {
        var container = document.getElementById('map');
        if (!container) {
            console.error('找不到地图容器 #map');
            return;
        }

        if (typeof maplibregl === 'undefined') {
            console.error('MapLibre GL JS 未加载');
            showFallback(container, 'Map Library Not Loaded');
            return;
        }

        // 检查WebGL支持
        var canvas = document.createElement('canvas');
        var gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) {
            console.error('WebGL 不可用');
            showFallback(container, 'WebGL Not Available');
            return;
        }

        try {
            // 使用Stadia Maps暗色主题 - 全球CDN，稳定可靠
            var map = new maplibregl.Map({
                container: 'map',
                style: 'https://tiles.stadiamaps.com/styles/stamen_toner_dark.json',
                center: [TOKYO_LNG, TOKYO_LAT],
                zoom: TOKYO_ZOOM,
                pitch: 60,
                bearing: -17.6,
                antialias: true
            });

            map.addControl(new maplibregl.NavigationControl(), 'top-right');
            map.addControl(new maplibregl.ScaleControl(), 'bottom-right');

            map.on('load', function() {
                console.log('地图加载完成');
                var loading = document.querySelector('.map-loading');
                if (loading) {
                    loading.classList.add('hidden');
                }
                
                // 添加3D建筑
                add3DBuildings(map);
            });

            map.on('error', function(e) {
                console.warn('地图事件错误:', e);
            });

        } catch (error) {
            console.error('初始化地图失败:', error);
            showFallback(container, 'Map Initialization Failed');
        }
    }

    // 添加3D建筑模型
    function add3DBuildings(map) {
        var layers = map.getStyle().layers;
        
        // 查找标签图层的索引，以便在标签下方插入建筑图层
        var labelLayerId;
        for (var i = 0; i < layers.length; i++) {
            if (layers[i].type === 'symbol') {
                labelLayerId = layers[i].id;
                break;
            }
        }

        // 查找包含building图层的数据源
        var sources = map.getStyle().sources;
        var buildingSourceId = null;
        var buildingSourceLayer = 'building';
        
        for (var sourceId in sources) {
            var source = sources[sourceId];
            // 检查是否是矢量瓦片源
            if (source.type === 'vector') {
                buildingSourceId = sourceId;
                break;
            }
        }

        if (!buildingSourceId) {
            console.log('未找到矢量瓦片数据源，无法添加3D建筑');
            return;
        }

        // 添加3D建筑图层
        map.addLayer({
            'id': '3d-buildings',
            'source': buildingSourceId,
            'source-layer': buildingSourceLayer,
            'filter': ['>', ['get', 'render_height'], 0],
            'type': 'fill-extrusion',
            'minzoom': 14,
            'paint': {
                'fill-extrusion-color': [
                    'interpolate',
                    ['linear'],
                    ['get', 'render_height'],
                    0, '#1a1a1a',
                    50, '#2a2a2a',
                    100, '#3a3a3a'
                ],
                'fill-extrusion-height': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    14, 0,
                    15, ['get', 'render_height']
                ],
                'fill-extrusion-base': [
                    'interpolate',
                    ['linear'],
                    ['zoom'],
                    14, 0,
                    15, ['get', 'render_min_height']
                ],
                'fill-extrusion-opacity': 0.9
            }
        }, labelLayerId);

        console.log('3D建筑图层已添加');
    }

    function showFallback(container, message) {
        var loading = document.querySelector('.map-loading');
        if (loading) {
            loading.textContent = message;
        }
    }

    initMap();

})();
