import React from 'react';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';
import CustomNode from './CustomNode';
import ThermometerNode from './ThermometerNode';
import ElectricBulbNode from './ElectricBulbNode';
import TelecommunicationNode from './TelecommunicationNode';
import FanNode from './FanNode';

const nodeTypes = {
  customNode: CustomNode,
  thermometer: ThermometerNode,
  electricBulb: ElectricBulbNode,
  telecommunication: TelecommunicationNode,
  fan: FanNode
};

export default function Canvas({ 
  nodes, 
  edges, 
  onNodesChange, 
  onEdgesChange, 
  onConnect, 
  onDrop,
  onDragOver,
  onNodeClick,
  onNodesDelete,
  onInit,
  reactFlowWrapper
}) {
  
  return (
    <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onNodesDelete={onNodesDelete}
        onInit={onInit}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        deleteKeyCode="Delete"
      >
        <Background />
        <Controls />
        <MiniMap 
          nodeColor={(node) => {
            switch(node.data.nodeType) {
              case 'inject': return '#e09f3e';
              case 'debug': return '#87bcde';
              case 'function': return '#e7e247';
              case 'modular-service': return '#7fb069';
              case 'thermometer': return '#f44336';
              case 'electric-bulb': return '#ffd54f';
              case 'telecommunication': return '#42a5f5';
              case 'fan': return '#4fc3f7';
              default: return '#d0d0d0';
            }
          }}
          style={{ background: '#f9f9f9' }}
        />
      </ReactFlow>
    </div>
  );
}
