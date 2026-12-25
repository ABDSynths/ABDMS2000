#pragma once
#include "LCDMenuFormatter_Tone.h"
#include "LCDMenuFormatter_ModFx.h"

namespace ABDMS2000
{

class LCDMenuFormatter
{
  public:
    static std::string pad16(const std::string &str)
    {
        return detail::lcdPad16(str);
    }

    static LCDScreenText formatPlayMode(const std::string &bank, int progNum, const std::string &progName)
    {
        return abd::synth::LcdTextFormatter::formatPlayMode(bank, progNum, progName, 16);
    }

    static LCDScreenText formatParameter(const std::string &rawParamId, float value)
    {
        std::string paramId = rawParamId;
        if (paramId.size() > 2 && paramId[0] == 't' && paramId[1] == '2' && paramId[2] >= 'A' && paramId[2] <= 'Z')
            paramId = static_cast<char>(paramId[2] - 'A' + 'a') + paramId.substr(3);

        LCDScreenText out;
        if (detail::formatToneFilterParam(paramId, value, out))
            return out;
        if (detail::formatModFxSeqParam(paramId, value, out))
            return out;

        std::string l1 = "EDIT PARAMETER  ";
        std::string l2 = paramId.substr(0, 10) + ":" + std::to_string(static_cast<int>(value));
        return {pad16(l1), pad16(l2)};
    }
};

}  // namespace ABDMS2000
