// MBTI 问卷问题 (15道性格问题 + 1道性别问题)
const questions = [
    {
        id: 1,
        question: "在社交场合中，你通常会？",
        optionA: "主动与陌生人交谈，享受热闹的氛围",
        optionB: "更愿意和熟悉的人交流，在人群中感到疲惫",
        dimension: "EI", // E/I维度
        valueA: "E",
        valueB: "I"
    },
    {
        id: 2,
        question: "当你需要做决定时，你更倾向于？",
        optionA: "根据事实、逻辑和数据来分析",
        optionB: "考虑他人的感受和价值观",
        dimension: "TF", // T/F维度
        valueA: "T",
        valueB: "F"
    },
    {
        id: 3,
        question: "面对一个新项目，你通常会？",
        optionA: "制定详细的计划，按步骤执行",
        optionB: "先开始做，边做边调整",
        dimension: "JP", // J/P维度
        valueA: "J",
        valueB: "P"
    },
    {
        id: 4,
        question: "在学习新事物时，你更喜欢？",
        optionA: "学习具体的事实、细节和实用方法",
        optionB: "理解概念、理论和可能性",
        dimension: "SN", // S/N维度
        valueA: "S",
        valueB: "N"
    },
    {
        id: 5,
        question: "周末来临，你通常会？",
        optionA: "提前安排好活动，有具体的计划",
        optionB: "随心所欲，看心情决定做什么",
        dimension: "JP",
        valueA: "J",
        valueB: "P"
    },
    {
        id: 6,
        question: "在团队合作中，你更看重？",
        optionA: "效率和结果，完成任务最重要",
        optionB: "团队和谐，照顾每个人的感受",
        dimension: "TF",
        valueA: "T",
        valueB: "F"
    },
    {
        id: 7,
        question: "当你休息时，你更喜欢？",
        optionA: "和朋友一起聚会、参加活动",
        optionB: "独自阅读、思考或享受安静时光",
        dimension: "EI",
        valueA: "E",
        valueB: "I"
    },
    {
        id: 8,
        question: "面对问题时，你更倾向于？",
        optionA: "关注眼前的现实，解决具体问题",
        optionB: "思考长远的可能性和未来的发展",
        dimension: "SN",
        valueA: "S",
        valueB: "N"
    },
    {
        id: 9,
        question: "你的工作风格是？",
        optionA: "有明确的截止日期，不喜欢临时变动",
        optionB: "灵活应变，在压力下也能工作",
        dimension: "JP",
        valueA: "J",
        valueB: "P"
    },
    {
        id: 10,
        question: "在冲突中，你通常会？",
        optionA: "直接指出问题，追求客观公正",
        optionB: "顾及双方感受，寻求和谐解决",
        dimension: "TF",
        valueA: "T",
        valueB: "F"
    },
    {
        id: 11,
        question: "你更喜欢什么样的工作环境？",
        optionA: "开放、充满互动和交流的环境",
        optionB: "安静、独立、可以专注的环境",
        dimension: "EI",
        valueA: "E",
        valueB: "I"
    },
    {
        id: 12,
        question: "在创意方面，你更擅长？",
        optionA: "改进现有的事物，优化细节",
        optionB: "创造全新的想法，探索可能性",
        dimension: "SN",
        valueA: "S",
        valueB: "N"
    },
    {
        id: 13,
        question: "你的思维方式更接近？",
        optionA: "逻辑分析，因果关系清晰",
        optionB: "整体感知，理解事物之间的联系",
        dimension: "TF",
        valueA: "T",
        valueB: "F"
    },
    {
        id: 14,
        question: "在时间管理上，你倾向于？",
        optionA: "严格按计划行事，不喜欢拖延",
        optionB: "灵活安排，有时会在最后一刻完成",
        dimension: "JP",
        valueA: "J",
        valueB: "P"
    },
    {
        id: 15,
        question: "你更感兴趣的是？",
        optionA: "具体的事物、实际的经验",
        optionB: "抽象的概念、未来的可能性",
        dimension: "SN",
        valueA: "S",
        valueB: "N"
    }
];