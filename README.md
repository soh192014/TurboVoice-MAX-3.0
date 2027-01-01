# TurboVoice-MAX-3.0
让你的 TurboWarp 世界拥有声音

# 🎙️ TurboVoice MAX 3.0

**让 TurboWarp 不只是游戏引擎，还能成为在线语音聊天室！**

TurboVoice MAX 是一个专为 TurboWarp 开发的实验性在线语音聊天扩展，采用 WebRTC + PeerJS 技术，支持实时语音传输、自定义用户名、多人语音房间以及 Scratch 玩家列表同步。

## ✨ Features | 功能

- 🌐 实时在线语音聊天
- 🏠 创建及加入语音房间
- 👥 最多8人房间（设计上限）
- ✏️ 自定义用户名及在线修改
- 📋 自动同步玩家名字列表
- 🔍 查询指定玩家用户名
- 🔇 麦克风静音
- 🔊 接收声音开关
- 🎚️ 自定义音量
- 📊 实时在线人数
- 🆔 成员信息 JSON
- 🛑 关闭语音并释放麦克风

## 📦 Installation | 安装说明

### 方法一：下载 JS 文件导入（推荐）

**Step 1 — 下载扩展**

下载本项目中的 `TurboVoiceMAX.js` 文件，并保存到电脑。

**Step 2 — 打开 TurboWarp**

打开 TurboWarp 在线编辑器或桌面编辑器。

**Step 3 — 添加扩展**

1. 点击左下角的「添加扩展」按钮。
2. 找到「Custom Extension（自定义扩展）」。
3. 点击进入自定义扩展加载界面。

**Step 4 — 导入文件**

1. 选择从本地文件加载（Load from File）。
2. 选择下载好的 `TurboVoiceMAX.js`。
3. 勾选「Run extension without sandbox（无沙箱运行）」。
4. 确认加载。

**Step 5 — 安装成功**

积木区域将出现：

> 🎙️ TurboVoice MAX

现在就可以使用语音聊天积木了！

---

### 方法二：通过 URL 导入

如果已经将 `TurboVoiceMAX.js` 上传到 GitHub Pages 或其他支持 HTTPS 的静态网站，可以通过 URL 加载。

1. 打开 TurboWarp。
2. 点击「添加扩展」。
3. 选择「Custom Extension」。
4. 选择通过 URL 加载。
5. 输入 JS 文件的完整直链，例如：

```text
https://raw.githubusercontent.com/soh192014/TurboVoice-MAX-3.0/refs/heads/main/main.js
```

6. 启用无沙箱运行。
7. 确认导入。


---

## 📥 Importing Projects | 导入已有项目

如果你已经有一个 Scratch 或 TurboWarp 项目：

1. 打开 TurboWarp 编辑器。
2. 导入 `.sb3` 项目文件。
3. 按照上述方法加载 TurboVoice MAX。
4. 将语音聊天积木添加到项目中。
5. 保存修改后的项目。

如果重新打开项目后提示加载扩展，请确认扩展来源并授权。

## ⚙️ Requirements | 运行要求

| 项目      | 要求                  |
| ---       | ---                  |
| TurboWarp | 支持自定义扩展         |
| 运行模式   | Unsandboxed          |
| 网络       | 需要互联网连接        |
| 麦克风     | 支持浏览器授权的麦克风 |
| 协议       | HTTPS 或 localhost   |
| 外部组件   | PeerJS               |
| 信令服务   | 可用的 PeerJS 服务    |

## 🚀 Quick Start | 快速开始

### 玩家 A：创建房间

1. 设置用户名。
2. 启动在线语音。
3. 允许麦克风权限。
4. 等待连接状态显示在线。
5. 创建语音房间。
6. 将房间 ID 分享给认识的玩家。

### 玩家 B：加入房间

1. 设置自己的用户名。
2. 启动在线语音。
3. 允许麦克风权限。
4. 等待连接状态显示在线。
5. 输入玩家 A 的房间 ID。
6. 加入语音聊天。

## 📋 Player List | 玩家名字列表

在 Scratch 中创建一个名为 `在线玩家` 的列表，然后使用：

```scratch
重复执行
    同步用户名到 Scratch 列表 [在线玩家 v]
    等待 (0.5) 秒
end
```

预期效果：

```text
在线玩家
1. 小乌龟
2. 海龟
3. 小森林
4. 蓝色星星
```

也可以使用用户名 JSON 积木，在自定义游戏界面中显示玩家名字。

## ❓ Troubleshooting | 常见问题

### Q：找不到麦克风？

- 检查电脑麦克风是否正常。
- 检查浏览器麦克风权限。
- 确认没有拒绝麦克风授权。
- 尝试使用 HTTPS 环境。

### Q：无法加入房间？

- 检查房间 ID 是否正确。
- 检查房主是否在线。
- 检查双方网络连接。
- 公共信令服务可能暂时不可用。
- 某些网络可能需要 TURN 中继服务。

### Q：听不到其他玩家？

- 检查接收声音是否开启。
- 检查音量设置。
- 检查对方是否静音。
- 点击游戏页面，允许浏览器播放音频。

### Q：用户名列表没有更新？

- 确认已经创建 Scratch 列表。
- 确认列表名称正确。
- 使用「同步用户名到 Scratch 列表」积木。
- 检查房间连接是否成功。

### Q：可以直接上传到普通 Scratch 吗？

本扩展依赖 TurboWarp 的自定义扩展及无沙箱功能，不适用于官方 Scratch 编辑器。

## 🔒 Privacy & Security | 隐私与安全

- 不主动录制或保存语音。
- 关闭语音时释放麦克风。
- 房间 ID 不等于密码。
- 自定义用户名不代表经过验证的真实身份。
- 无沙箱扩展具有较高权限，请检查代码来源。
- 建议只与认识和信任的人进行语音交流。

## 🛠️ Technology | 技术

- JavaScript
- WebRTC
- PeerJS
- TurboWarp Extension API
- MediaDevices API

## 📌 Development Status | 开发状态

| 项目             | 信息                |
|---              |---                  |
| Version         | 3.0                 |
| Status          | Experimental / Beta |
| Maximum Players | 8（设计上限）        |
| License         | 未指定               |

本扩展已进行 JavaScript 语法检查，完成实际多人联机测试。

---

**TurboVoice MAX — Give your TurboWarp projects a voice.**

*让你的 TurboWarp 世界拥有声音。*

## 如有任何问题，欢迎通过电子邮件联络我： 

📧 yifeng14919@gmail.com

⚠️ 请勿发送垃圾邮件、广告或诈骗信息。对于恶意骚扰、垃圾邮件及诈骗行为，我们保留向相关平台或有关部门投诉的权利。

感谢配合！
