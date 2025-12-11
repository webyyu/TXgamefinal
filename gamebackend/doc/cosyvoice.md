语音合成CosyVoice Python SDK
更新时间：2025-09-12 11:42:33
产品详情
我的收藏
本文介绍语音合成CosyVoice Python SDK的参数和接口细节。

用户指南：关于模型介绍和选型建议请参见语音合成-CosyVoice/Sambert。

在线体验：仅cosyvoice-v1支持在线体验。

前提条件
已开通服务并获取API Key。请配置API Key到环境变量，而非硬编码在代码中，防范因代码泄露导致的安全风险。

说明
当您需要为第三方应用或用户提供临时访问权限，或者希望严格控制敏感数据访问、删除等高风险操作时，建议使用临时鉴权Token。

与长期有效的 API Key 相比，临时鉴权 Token 具备时效性短（60秒）、安全性高的特点，适用于临时调用场景，能有效降低API Key泄露的风险。

使用方式：在代码中，将原本用于鉴权的 API Key 替换为获取到的临时鉴权 Token 即可。

安装最新版DashScope SDK。

模型与价格
在资源与预算允许的情况下，优先选择 cosyvoice-v3-plus 获取最佳合成效果，对成本敏感时可选 cosyvoice-v3 平衡质量与价格，其余版本仅建议在兼容或低要求场景使用。




模型名称

单价

免费额度

cosyvoice-v3-plus

2元/万字符

每主账号每模型每月2000字符。

cosyvoice-v3和cosyvoice-v3-plus模型开放邀测（所有人可见，申请使用），申请通过后发放免费额度。

cosyvoice-v3

0.4元/万字符

cosyvoice-v2

2元/万字符

cosyvoice-v1

字符计算规则：1个汉字算2个字符，英文、标点符号、空格均按照1个字符计费

更多说明：限流、功能特性

语音合成文本限制与格式规范
文本长度限制
非流式调用（同步调用或异步调用）：单次发送文本长度不得超过 2000 字符。

流式调用：单次发送文本长度不得超过 2000 字符，且累计发送文本总长度不得超过 20 万字符。

字符计算规则
汉字：2字符

英文字母/数字/标点/空格：1字符

计算文本长度时，SSML标签内容也包含在内

示例：

"你好" → 2+2=4字符

"中A文123" → 2+1+2+1+1+1=8字符

"中文。" → 2+2+1=5字符

"中 文。" → 2+1+2+1=6字符

"<speak>你好<speak/>" → 7+2+2+8=19字符

编码格式
需采用UTF-8编码。

数学表达式支持说明
当前数学表达式解析功能仅适用于cosyvoice-v2模型，支持识别中小学常见的数学表达式，包括但不限于基础运算、代数、几何等内容。

详情请参见Latex能力支持说明。

SSML标记语言支持说明
当前SSML（Speech Synthesis Markup Language，语音合成标记语言）功能仅适用于cosyvoice-v2模型的部分音色（请查看音色列表确认是否支持SSML），使用时需满足以下条件：

使用DashScope SDK 1.23.4 或更高版本

仅支持同步调用和异步调用（即SpeechSynthesizer类的call方法），不支持流式调用（即SpeechSynthesizer类的streaming_call方法）

使用方法与普通语音合成一致：将包含SSML的文本传入SpeechSynthesizer类的call方法即可

快速开始
SpeechSynthesizer类提供了语音合成的关键接口，支持以下几种调用方式：

同步调用：提交文本后，服务端立即处理并返回完整的语音合成结果。整个过程是阻塞式的，客户端需要等待服务端完成处理后才能继续下一步操作。适合短文本语音合成场景。

异步调用：将文本一次发送至服务端并实时接收语音合成结果，不允许将文本分段发送。适用于对实时性要求高的短文本语音合成场景。

流式调用：将文本逐步发送到服务端并实时接收语音合成结果，允许将长文本分段发送，服务端在接收到部分文本后便立即开始处理。适合实时性要求高的长文本语音合成场景。

同步调用
提交单个语音合成任务，无需调用回调函数，进行语音合成（无流式输出中间结果），最终一次性获取完整结果。

image
实例化SpeechSynthesizer类绑定请求参数，调用call方法进行合成并获取二进制音频数据。

发送的文本长度不得超过2000字符（详情请参见SpeechSynthesizer类的call方法）。

重要
每次调用call方法前，需要重新初始化SpeechSynthesizer实例。

点击查看完整示例

异步调用
提交单个语音合成任务，通过回调的方式流式输出中间结果，合成结果通过ResultCallback中的回调函数流式获取。

image
实例化SpeechSynthesizer类绑定请求参数和回调接口（ResultCallback），调用call方法进行合成并通过回调接口（ResultCallback）的on_data方法实时获取合成结果。

发送的文本长度不得超过2000字符（详情请参见SpeechSynthesizer类的call方法）。

重要
每次调用call方法前，需要重新初始化SpeechSynthesizer实例。

点击查看完整示例

流式调用
在同一个语音合成任务中分多次提交文本，并通过回调的方式实时获取合成结果。

说明
流式输入时可多次调用streaming_call按顺序提交文本片段。服务端接收文本片段后自动进行分句：

完整语句立即合成

不完整语句缓存至完整后合成

调用 streaming_complete 时，服务端会强制合成所有已接收但未处理的文本片段（包括未完成的句子）。

发送文本片段的间隔不得超过23秒，否则触发“request timeout after 23 seconds”异常。

若无待发送文本，需及时调用 streaming_complete结束任务。

服务端强制设定23秒超时机制，客户端无法修改该配置。
image
实例化SpeechSynthesizer类

实例化SpeechSynthesizer类绑定请求参数和回调接口（ResultCallback）。

流式传输

多次调用SpeechSynthesizer类的streaming_call方法分片提交待合成文本，将待合成文本分段发送至服务端。

在发送文本的过程中，服务端会通过回调接口（ResultCallback）的on_data方法，将合成结果实时返回给客户端。

每次调用streaming_call方法发送的文本片段（即text）长度不得超过2000字符，累计发送的文本总长度不得超过20万字符。

结束处理

调用SpeechSynthesizer类的streaming_complete方法结束语音合成。

该方法会阻塞当前线程，直到回调接口（ResultCallback）的on_complete或者on_error回调触发后才会释放线程阻塞。

请务必确保调用该方法，否则可能会导致结尾部分的文本无法成功转换为语音。

点击查看完整示例

请求参数
请求参数通过SpeechSynthesizer类的构造方法进行设置。






参数

类型

默认值

是否必须

说明

model

str

-

是

指定模型。

不同版本的模型编码方式一致，但使用时须确保模型（model）与音色（voice）匹配：每个版本的模型只能使用本版本的默认音色或专属音色。

voice

str

-

是

指定语音合成所使用的音色。

支持默认音色和专属音色：

默认音色：参见音色列表章节。

专属音色：通过声音复刻功能定制。使用复刻音色时，请确保声音复刻与语音合成使用同一账号。详细操作步骤请参见语音合成。

⚠️ 使用声音复刻系列模型合成语音时，仅能使用该模型复刻生成的专属音色，不能使用默认音色。

⚠️ 使用专属音色合成语音时，语音合成模型（model）必须与声音复刻模型（target_model）相同。

format

enum

因音色而异

否

指定音频编码格式及采样率。

若未指定format，则合成音频采样率为22.05kHz，格式为mp3。

说明
默认采样率代表当前音色的最佳采样率，缺省条件下默认按照该采样率输出，同时支持降采样或升采样。

可指定的音频编码格式及采样率如下：

所有模型均支持的音频编码格式及采样率：

AudioFormat.WAV_8000HZ_MONO_16BIT，代表音频格式为wav，采样率为8kHz

AudioFormat.WAV_16000HZ_MONO_16BIT，代表音频格式为wav，采样率为16kHz

AudioFormat.WAV_22050HZ_MONO_16BIT，代表音频格式为wav，采样率为22.05kHz

AudioFormat.WAV_24000HZ_MONO_16BIT，代表音频格式为wav，采样率为24kHz

AudioFormat.WAV_44100HZ_MONO_16BIT，代表音频格式为wav，采样率为44.1kHz

AudioFormat.WAV_48000HZ_MONO_16BIT，代表音频格式为wav，采样率为48kHz

AudioFormat.MP3_8000HZ_MONO_128KBPS，代表音频格式为mp3，采样率为8kHz

AudioFormat.MP3_16000HZ_MONO_128KBPS，代表音频格式为mp3，采样率为16kHz

AudioFormat.MP3_22050HZ_MONO_256KBPS，代表音频格式为mp3，采样率为22.05kHz

AudioFormat.MP3_24000HZ_MONO_256KBPS，代表音频格式为mp3，采样率为24kHz

AudioFormat.MP3_44100HZ_MONO_256KBPS，代表音频格式为mp3，采样率为44.1kHz

AudioFormat.MP3_48000HZ_MONO_256KBPS，代表音频格式为mp3，采样率为48kHz

AudioFormat.PCM_8000HZ_MONO_16BIT，代表音频格式为pcm，采样率为8kHz

AudioFormat.PCM_16000HZ_MONO_16BIT，代表音频格式为pcm，采样率为16kHz

AudioFormat.PCM_22050HZ_MONO_16BIT，代表音频格式为pcm，采样率为22.05kHz

AudioFormat.PCM_24000HZ_MONO_16BIT，代表音频格式为pcm，采样率为24kHz

AudioFormat.PCM_44100HZ_MONO_16BIT，代表音频格式为pcm，采样率为44.1kHz

AudioFormat.PCM_48000HZ_MONO_16BIT，代表音频格式为pcm，采样率为48kHz

除cosyvoice-v1外，其他模型支持的音频编码格式及采样率：

音频格式为opus时，支持通过bit_rate参数调整码率。仅对1.24.0及之后版本的DashScope适用。

AudioFormat.OGG_OPUS_8KHZ_MONO_32KBPS，代表音频格式为opus，采样率为8kHz，码率为32kbps

AudioFormat.OGG_OPUS_16KHZ_MONO_16KBPS，代表音频格式为opus，采样率为16kHz，码率为16kbps

AudioFormat.OGG_OPUS_16KHZ_MONO_32KBPS，代表音频格式为opus，采样率为16kHz，码率为32kbps

AudioFormat.OGG_OPUS_16KHZ_MONO_64KBPS，代表音频格式为opus，采样率为16kHz，码率为64kbps

AudioFormat.OGG_OPUS_24KHZ_MONO_16KBPS，代表音频格式为opus，采样率为24kHz，码率为16kbps

AudioFormat.OGG_OPUS_24KHZ_MONO_32KBPS，代表音频格式为opus，采样率为24kHz，码率为32kbps

AudioFormat.OGG_OPUS_24KHZ_MONO_64KBPS，代表音频格式为opus，采样率为24kHz，码率为64kbps

AudioFormat.OGG_OPUS_48KHZ_MONO_16KBPS，代表音频格式为opus，采样率为48kHz，码率为16kbps

AudioFormat.OGG_OPUS_48KHZ_MONO_32KBPS，代表音频格式为opus，采样率为48kHz，码率为32kbps

AudioFormat.OGG_OPUS_48KHZ_MONO_64KBPS，代表音频格式为opus，采样率为48kHz，码率为64kbps

volume

int

50

否

合成音频的音量，取值范围：0~100。

重要
该字段在不同版本的DashScope SDK中有所不同：

1.20.10及以后版本的SDK：volume

1.20.10以前版本的SDK：volumn

speech_rate

float

1.0

否

合成音频的语速，取值范围：0.5~2。

0.5：表示默认语速的0.5倍速。

1：表示默认语速。默认语速是指模型默认输出的合成语速，语速会因音色不同而略有不同。约每秒钟4个字。

2：表示默认语速的2倍速。

pitch_rate

float

1.0

否

合成音频的语调，取值范围：0.5~2。

bit_rate

int

32

否

指定音频的码率，取值范围：6~510kbps。

码率越大，音质越好，音频文件体积越大。

仅在音频格式（format）为opus时可用。

cosyvoice-v1模型不支持该参数。

说明
bit_rate需要通过万能参数additional_params进行设置：

 
synthesizer = SpeechSynthesizer(model="cosyvoice-v2",
                                voice="longxiaochun_v2",
                                format=AudioFormat.OGG_OPUS_16KHZ_MONO_16KBPS,
                                additional_params={"bit_rate": 32})
seed

int

0

否

生成时使用的随机数种子，使合成的效果产生变化。默认值0。取值范围：0~65535。

仅cosyvoice-v3、cosyvoice-v3-plus支持该功能。

language_hints

list[str]

-

否

设置合成语种。

仅cosyvoice-v3、cosyvoice-v3-plus支持该功能。

当前只支持同时配置一个语种。

取值范围：

"zh"：中文

"en"：英文

instruction

String

-

否

设置提示词。

仅cosyvoice-v3、cosyvoice-v3-plus支持该功能。

目前仅支持设置情感。

格式：“你说话的情感是<情感值>。”（注意，结尾一定不要遗漏句号）。

支持的情感值：neutral、fearful、angry、sad、surprised、happy、disgusted。

callback

ResultCallback

-

否

回调接口（ResultCallback）.

关键接口
SpeechSynthesizer类
SpeechSynthesizer通过“from dashscope.audio.tts_v2 import *”方式引入，提供语音合成的关键接口。





方法

参数

返回值

描述

 
def call(self, text: str, timeout_millis=None)
text：待合成文本

timeout_millis：阻塞线程的超时时间，单位为毫秒，不设置或值为0时不生效

没有指定ResultCallback时返回二进制音频数据，否则返回None

将整段文本（无论是纯文本还是包含SSML的文本）转换为语音。

在创建SpeechSynthesizer实例时，存在以下两种情况：

没有指定ResultCallback：call方法会阻塞当前线程直到语音合成完成并返回二进制音频数据。使用方法请参见同步调用。

指定了ResultCallback：call方法会立刻返回None，并通过回调接口（ResultCallback）的on_data方法返回语音合成的结果。使用方法请参见异步调用。

重要
每次调用call方法前，需要重新初始化SpeechSynthesizer实例。

 
def streaming_call(self, text: str)
text：待合成文本片段

无

流式发送待合成文本（不支持包含SSML的文本）。

您可以多次调用该接口，将待合成文本分多次发送给服务端。合成结果通过回调接口（ResultCallback）的on_data方法获取。

使用方法请参见流式调用。

 
def streaming_complete(self, complete_timeout_millis=600000)
complete_timeout_millis：等待时间，单位为毫秒

无

结束流式语音合成。

该方法阻塞当前线程N毫秒（具体时长由complete_timeout_millis决定），直到任务结束。如果completeTimeoutMillis设置为0，则无限期等待。

默认情况下，如果等待时间超过10分钟，则停止等待。

使用方法请参见流式调用。

重要
在流式调用时，请务必确保调用该方法，否则可能会出现合成语音缺失的问题。

 
def get_last_request_id(self)
无

上一个任务的request_id

获取上一个任务的request_id。

 
def get_first_package_delay(self)
无

首包延迟

获取首包延迟（一般在500ms左右）。

首包延迟是开始发送文本和接收第一个音频包之间的时间，单位为毫秒。在任务完成后使用。

首次发送文本时需建立 WebSocket 连接，因此首包延迟会包含连接建立的耗时。

 
def get_response(self)
无

最后一次报文

获取最后一次报文（为JSON格式的数据），可以用于获取task-failed报错。

回调接口（ResultCallback）
异步调用或流式调用时，服务端会通过回调的方式，将关键流程信息和数据返回给客户端。您需要实现回调方法，处理服务端返回的信息或者数据。

通过“from dashscope.audio.tts_v2 import *”方式引入。

点击查看示例





方法

参数

返回值

描述

 
def on_open(self) -> None
无

无

当和服务端建立连接完成后，该方法立刻被回调。

 
def on_event( self, message: str) -> None
message：服务端返回的信息

无

当服务有回复时会被回调。message为JSON字符串，解析可获取Task ID（task_id参数）、本次请求中计费的有效字符数（characters参数）等信息。

 
def on_complete(self) -> None
无

无

当所有合成数据全部返回（语音合成完成）后被回调。

 
def on_error(self, message) -> None
message：异常信息

无

发生异常时该方法被回调。

 
def on_data(self, data: bytes) -> None
data：服务器返回的二进制音频数据

无

当服务器有合成音频返回时被回调。

您可以将二进制音频数据合成为一个完整的音频文件后使用播放器播放，也可以通过支持流式播放的播放器实时播放。

重要
流式语音合成中，对于mp3/opus等压缩格式，音频分段传输需使用流式播放器，不可逐帧播放，避免解码失败。

支持流式播放的播放器：ffmpeg、pyaudio (Python)、AudioFormat (Java)、MediaSource (Javascript)等。
将音频数据合成完整的音频文件时，应以追加模式写入同一文件。

流式语音合成的wav/mp3 格式音频仅首帧包含头信息，后续帧为纯音频数据。

 
def on_close(self) -> None
无

无

当服务已经关闭连接后被回调。

响应结果
服务器返回二进制音频数据：

同步调用：对SpeechSynthesizer类的call方法返回的二进制音频数据进行处理。

异步调用或流式调用：对回调接口（ResultCallback）的on_data方法的参数（bytes类型数据）进行处理。

错误码
如遇报错问题，请参见错误信息进行排查。

若问题仍未解决，请加入开发者群反馈遇到的问题，并提供Request ID，以便进一步排查问题。

更多示例
更多示例，请参见GitHub。

音色列表
当前默认支持的音色如下表所示。若您需要更加个性化的音色，可通过声音复刻功能免费定制专属音色，详情请参见使用复刻的音色进行语音合成。

进行语音合成时，model参数必须与所选音色对应，否则调用将失败。

待合成文本（text）应使用与所选音色语种一致的语言，否则可能出现发音错误或不自然

cosyvoice-v3cosyvoice-v2cosyvoice-v1
适用场景

音色

音色特质

音频试听（右键保存音频）

voice参数

语言

权限要求

童声（标杆音色）

龙呼呼

天真烂漫女童

longhuhu_v3

中、英

⚠️ 若有语音服务业务对接人，请直接联系其申请开通；否则请提交工单申请

常见问题
功能特性/计量计费/限流
Q：我想了解CosyVoice的功能特性、计量计费、限流等信息，应该去哪里查看？
以上信息可在语音合成（CosyVoice）中查看。

Q：当遇到发音不准的情况时，有什么解决方案可以尝试？
通过SSML可以对语音合成效果进行个性化定制。

Q：当前RPS（Requests Per Second）无法满足实际业务需求，该怎么办？如何扩容？是否收费？
您可以选择提交阿里云工单或加入开发者群进行申请。扩容免费。

Q：如何指定待合成语音的语种？
待合成语音的语种无法通过请求参数进行指定，若您想合成指定语种的语音，请参见音色列表，根据音色的“语言”选择合适的音色进行合成。

Q：cosyvoice-v1 和 cosyvoice-v2 有什么区别？计费方式是否不同？
v1 和 v2 在编码方式上相同，但使用时需注意请求参数 model 和 voice 的设置需匹配实际版本（如 v2 模型需使用 v2 音色，否则会报错）。

v1 和 v2 的计费方式完全一致。

Q：语音合成是按文本字符数计费的，要如何查看或获取每次合成的文本长度？
根据是否开启日志，有不同的获取方式：

未开启日志

同步调用：需要按照字符计算规则自行计算。

其他调用方式：通过回调接口（ResultCallback）on_event方法的message参数获取。message为JSON字符串，解析可获取本次请求中计费的有效字符数（characters参数）。请以收到的最后一个message为准。

开启日志

在控制台会打印如下日志，characters即为本次请求中计费的有效字符数。请以打印的最后一个日志为准。

 
2025-08-27 11:02:09,429 - dashscope - speech_synthesizer.py - on_message - 454 - DEBUG - <<<recv {"header":{"task_id":"62ebb7d6cb0a4080868f0edb######","event":"result-generated","attributes":{}},"payload":{"output":{"sentence":{"words":[]}},"usage":{"characters":15}}}
点击查看如何开启日志

故障排查
如遇代码报错问题，请根据错误码中的信息进行排查。

Q：如何获取Request ID？
通过以下两种方式可以获取：

在回调接口（ResultCallback）的on_event方法中对JSON字符串message进行解析。

调用SpeechSynthesizer的get_last_request_id方法。

Q：使用SSML功能失败是什么原因？
请按以下步骤排查：

确保当前音色支持SSML功能（声音复刻音色不支持SSML）

确保model参数值为cosyvoice-v2

安装最新版本 DashScope SDK

确保使用正确的接口：只有SpeechSynthesizer类的call方法支持SSML

确保待合成文本为纯文本格式且符合格式要求，详情请参见SSML标记语言介绍

Q：为什么音频无法播放？
请根据以下场景逐一排查：

音频保存为完整文件（如xx.mp3）的情况

音频格式一致性：确保请求参数中设置的音频格式与文件后缀一致。例如，如果请求参数设置的音频格式为wav，但文件后缀为mp3，可能会导致播放失败。

播放器兼容性：确认使用的播放器是否支持该音频文件的格式和采样率。例如，某些播放器可能不支持高采样率或特定编码的音频文件。

流式播放音频的情况

将音频流保存为完整文件，尝试使用播放器播放。如果文件无法播放，请参考场景 1 的排查方法。

如果文件可以正常播放，则问题可能出在流式播放的实现上。请确认使用的播放器是否支持流式播放。

常见的支持流式播放的工具和库包括：ffmpeg、pyaudio (Python)、AudioFormat (Java)、MediaSource (Javascript)等。

Q：为什么音频播放卡顿？
请根据以下场景逐一排查：

音频保存为完整文件（如xx.mp3）的情况

请加入开发者群，并提供Request ID，以便我们为您排查问题。

流式播放音频的情况

检查文本发送速度： 确保发送文本的间隔合理，避免前一句音频播放完毕后，下一句文本未能及时发送。

检查回调函数性能：

检查回调函数中是否存在过多业务逻辑，导致阻塞。

回调函数运行在 WebSocket 线程中，若被阻塞，可能会影响 WebSocket 接收网络数据包，进而导致音频接收卡顿。

建议将音频数据写入一个独立的音频缓冲区（audio buffer），然后在其他线程中读取并处理，避免阻塞 WebSocket 线程。

检查网络稳定性： 确保网络连接稳定，避免因网络波动导致音频传输中断或延迟。

进一步排查： 如果以上方法仍未解决问题，请加入开发者群，并提供Request ID，以便我们为您进一步排查问题。

Q：语音合成慢（合成时间长）是什么原因？
请按以下步骤排查：

检查输入间隔

如果是流式语音合成，请确认文字发送间隔是否过长（如上段发出后延迟数秒才发送下段），过久间隔会导致合成总时长增加。

分析性能指标

若首包延迟不符合如下要求，请提交Request ID给技术团队进行排查。

首包延迟：正常500ms左右。

RTF（RTF = 合成总耗时/音频时长）：正常0.3左右。

Q：合成的语音发音错误如何处理？
若当前使用的模型为cosyvoice-v1，推荐使用cosyvoice-v2，v2效果更好且支持SSML。

若当前使用的模型为cosyvoice-v2，请使用SSML的<phoneme>标签指定正确的发音。

Q：为什么没有返回语音？为什么结尾部分的文本没能成功转换成语音？（合成语音缺失）
请检查是否遗漏了调用SpeechSynthesizer类的streaming_complete方法。在语音合成过程中，服务端会在缓存足够文本后才开始合成。如果未调用streaming_complete方法，可能会导致缓存中的结尾部分文本未能被合成为语音。

Q：SSL证书校验失败如何处理？
安装系统根证书

 
sudo yum install -y ca-certificates
sudo update-ca-trust enable
代码中添加如下内容

 
import os
os.environ["SSL_CERT_FILE"] = "/etc/ssl/certs/ca-bundle.crt"
Q：Mac环境下出现“SSL: CERTIFICATE_VERIFY_FAILED”异常是什么原因？（websocket closed due to [SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate (_ssl.c:1000)）
在连接 WebSocket 时，可能会遇到 OpenSSL 验证证书失败的问题，提示找不到证书。这通常是由于 Python 环境的证书配置不正确导致的。可以通过以下步骤手动定位并修复证书问题：

导出系统证书并设置环境变量 执行以下命令，将 macOS 系统中的所有证书导出到一个文件，并将其设置为 Python 和相关库的默认证书路径：

 
security find-certificate -a -p > ~/all_mac_certs.pem
export SSL_CERT_FILE=~/all_mac_certs.pem
export REQUESTS_CA_BUNDLE=~/all_mac_certs.pem
创建符号链接以修复 Python 的 OpenSSL 配置 如果 Python 的 OpenSSL 配置缺失证书，可以通过以下命令手动创建符号链接。请确保替换命令中的路径为本地 Python 版本的实际安装目录：

 
# 3.9是示例版本号，请根据您本地安装的 Python 版本调整路径
ln -s /etc/ssl/* /Library/Frameworks/Python.framework/Versions/3.9/etc/openssl
重新启动终端并清除缓存 完成上述操作后，请关闭并重新打开终端，以确保环境变量生效。清除可能的缓存后重试连接 WebSocket。

通过以上步骤，可以解决因证书配置错误导致的连接问题。如果问题仍未解决，请检查目标服务器的证书配置是否正确。

Q：运行代码提示“AttributeError: module 'websocket' has no attribute 'WebSocketApp'. Did you mean: 'WebSocket'?”是什么原因？
原因是没有安装websocket-client或websocket-client版本不匹配，请依次执行以下命令：

 
pip uninstall websocket-client
pip uninstall websocket
pip install websocket-client
权限与认证
Q：我希望我的 API Key 仅用于 CosyVoice 语音合成服务，而不被百炼其他模型使用（权限隔离），我该如何做？
可以通过新建业务空间并只授权特定模型来限制API Key的使用范围。详情请参见业务空间管理。

Q：使用子业务空间的API Key是否可以调用CosyVoice模型？
对于默认业务空间，cosyvoice-v1和cosyvoice-v2均可调用。

对于子业务空间：需要为API Key对应的子业务空间进行模型授权，详情请参见子业务空间的模型调用。