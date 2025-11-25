import React, { useEffect, useState } from 'react';
import { Handle, Position } from 'reactflow';

// 温度计可视化组件
export default function ThermometerNode({ data, selected }) {
  const [temperature, setTemperature] = useState(data.temperature || 0);
  const [isPolling, setIsPolling] = useState(false);

  const minTemp = data.config?.minTemp ?? 0;
  const maxTemp = data.config?.maxTemp ?? 100;
  const endpoint = data.config?.endpoint || 'http://localhost:5005/api/boiler/temperature';
  const pollInterval = Math.max(500, data.config?.pollInterval || 2000);

  // 计算温度百分比（0-100）
  const tempPercent = Math.max(0, Math.min(100, ((temperature - minTemp) / (maxTemp - minTemp)) * 100));

  // 根据温度获取颜色
  const getColor = () => {
    const percent = tempPercent;
    if (percent < 30) return '#4CAF50'; // 绿色 - 低温
    if (percent < 60) return '#FFC107'; // 黄色 - 中温
    if (percent < 80) return '#FF9800'; // 橙色 - 高温
    return '#F44336'; // 红色 - 超高温
  };

  // 当外部通过数据流更新温度时同步状态
  useEffect(() => {
    if (typeof data.temperature === 'number') {
      setTemperature(data.temperature);
    }
  }, [data.temperature]);

  // 轮询获取温度数据
  useEffect(() => {
    if (!endpoint || endpoint === '') return;

    setIsPolling(true);
    const fetchTemp = async () => {
      try {
        const res = await fetch(endpoint, {
          method: data.config?.method || 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (res.ok) {
          const data = await res.json();
          const temp = data.temperature ?? data.value ?? data ?? 0;
          setTemperature(Number(temp));
        }
      } catch (error) {
        console.error('[ThermometerNode] 获取温度失败:', error);
      }
    };

    // 立即获取一次
    fetchTemp();

    // 设置定时轮询
    const timer = setInterval(fetchTemp, pollInterval);

    return () => {
      clearInterval(timer);
      setIsPolling(false);
    };
  }, [endpoint, pollInterval, data.config?.method]);

  // 温度计高度（像素）
  const thermometerHeight = 120;
  const thermometerWidth = 40;
  const liquidHeight = (tempPercent / 100) * (thermometerHeight - 20); // 留出底部空间

  return (
    <div
      style={{
        padding: '10px 15px',
        borderRadius: 8,
        background: '#fff',
        border: selected ? '2px solid #2196F3' : '1px solid #ddd',
        minWidth: 140,
        textAlign: 'center',
        fontSize: 13,
        fontWeight: 500,
        color: '#333',
        cursor: 'move',
        boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.15)' : '0 2px 4px rgba(0,0,0,0.1)',
        position: 'relative'
      }}
    >
      {/* 输入端口 (左侧) */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: 10,
          height: 10,
          background: '#555',
          border: '2px solid white'
        }}
      />

      {/* 温度计可视化 */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        {/* 温度值显示 */}
        <div style={{ fontSize: 18, fontWeight: 700, color: getColor() }}>
          {temperature.toFixed(1)}°C
        </div>

        {/* 温度计图形 */}
        <div
          style={{
            position: 'relative',
            width: thermometerWidth,
            height: thermometerHeight,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          {/* 温度计外框（玻璃管） */}
          <div
            style={{
              position: 'absolute',
              width: 15,
              height: thermometerHeight - 20,
              border: '2px solid #333',
              borderRadius: '10px 10px 0 0',
              background: 'rgba(255,255,255,0.8)',
              overflow: 'hidden'
            }}
          >
            {/* 温度液体（根据温度值动态高度） */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                width: '100%',
                height: `${liquidHeight}px`,
                background: `linear-gradient(to top, ${getColor()}, ${getColor()}88)`,
                transition: 'height 0.3s ease, background 0.3s ease',
                borderRadius: '0 0 8px 8px'
              }}
            />
          </div>

          {/* 温度计底部（球体） */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: '2px solid #333',
              background: `radial-gradient(circle at 30% 30%, ${getColor()}cc, ${getColor()})`,
              transition: 'background 0.3s ease'
            }}
          />

          {/* 刻度线 */}
          {[0, 25, 50, 75, 100].map((percent) => {
            const temp = minTemp + (percent / 100) * (maxTemp - minTemp);
            const yPos = thermometerHeight - 20 - (percent / 100) * (thermometerHeight - 20);
            return (
              <div
                key={percent}
                style={{
                  position: 'absolute',
                  left: 24,
                  top: yPos,
                  width: 6,
                  height: 1,
                  background: '#666',
                  fontSize: 8,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 8
                }}
              >
                <span style={{ fontSize: 9, color: '#666', marginLeft: 4 }}>
                  {temp.toFixed(0)}
                </span>
              </div>
            );
          })}
        </div>

        {/* 节点标签 */}
        <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
          {data.label || '温度计'}
        </div>
        {data.config?.name && (
          <div style={{ fontSize: 10, color: '#999', marginTop: 2 }}>
            {data.config.name}
          </div>
        )}

        {/* 状态指示 */}
        {isPolling && (
          <div style={{ fontSize: 9, color: '#4CAF50', marginTop: 2 }}>
            ● 实时更新
          </div>
        )}
      </div>

      {/* 输出端口 (右侧) */}
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: 10,
          height: 10,
          background: '#555',
          border: '2px solid white'
        }}
      />
    </div>
  );
}

