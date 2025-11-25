# Flow/Node 数据契约（JS 版说明）

```json
{
  "id": "flow-1",
  "label": "My Flow",
  "nodes": [
    {
      "id": "n1",
      "type": "inject",
      "z": "flow-1",
      "position": { "x": 100, "y": 100 },
      "wires": [["n2"]],
      "config": { "payload": "hello", "intervalMs": 0 }
    }
  ]
}
```

- NodeDefinition（后端 `GET /nodes` 返回）
```json
{
  "type": "debug",
  "label": "Debug",
  "category": "common",
  "defaults": {}
}
```


