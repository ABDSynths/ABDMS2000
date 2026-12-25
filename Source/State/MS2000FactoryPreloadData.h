#pragma once
#include <array>
#include <cstddef>
#include <cstdint>

namespace ABDMS2000
{
namespace FactoryPreload
{

// Extracted directly from the read-only Factory Preload region of the Korg MS2000
// 1MB Flash ROM (flash.bin @ 0x0B0000 - 0x0B7EFF, 128 programs x 254 bytes = 32,512 bytes).

static constexpr size_t kNumPrograms = 128;
static constexpr size_t kProgramSize = 254;

static constexpr uint8_t kFactoryPreloadPrograms[128][254] = {
#include "MS2000FactoryPreloadData_BankA.h"
#include "MS2000FactoryPreloadData_BankB.h"
#include "MS2000FactoryPreloadData_BankC.h"
#include "MS2000FactoryPreloadData_BankD.h"
#include "MS2000FactoryPreloadData_BankE.h"
#include "MS2000FactoryPreloadData_BankF.h"
#include "MS2000FactoryPreloadData_BankG.h"
#include "MS2000FactoryPreloadData_BankH.h"
};

}  // namespace FactoryPreload
}  // namespace ABDMS2000
