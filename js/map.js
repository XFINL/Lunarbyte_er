// 初始化3D矢量地图
// 使用MapLibre GL JS - 开源免费的矢量地图库

(function() {
    'use strict';

    var TOKYO_LNG = 139.6917;
    var TOKYO_LAT = 35.6895;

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
            var map = new maplibregl.Map({
                container: 'map',
                style: {
                    version: 8,
                    sources: {
                        'osm': {
                            type: 'raster',
                            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                            tileSize: 256,
                            attribution: 'OpenStreetMap'
                        }
                    },
                    layers: [{
                        id: 'osm-tiles',
                        type: 'raster',
                        source: 'osm',
                        minzoom: 0,
                        maxzoom: 19
                    }]
                },
                center: [TOKYO_LNG, TOKYO_LAT],
                zoom: 11,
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
            });

            map.on('error', function(e) {
                console.warn('地图事件错误:', e);
            });

        } catch (error) {
            console.error('初始化地图失败:', error);
            showFallback(container, 'Map Initialization Failed');
        }
    }

    function showFallback(container, message) {
        var loading = document.querySelector('.map-loading');
        if (loading) {
            loading.textContent = message;
        }
    }

    initMap();

})();
