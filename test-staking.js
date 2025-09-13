const { ethers } = require("hardhat");
const fs = require('fs');

async function main() {
    console.log("开始测试质押合约功能...");
    
    // 读取部署的合约地址
    let addresses;
    try {
        addresses = JSON.parse(fs.readFileSync('deployed-addresses.json', 'utf8'));
    } catch (error) {
        console.error("请先运行部署脚本: npx hardhat run deploy.js");
        return;
    }
    
    // 获取账户
    const [deployer, user1, user2] = await ethers.getSigners();
    console.log("测试账户:");
    console.log("- 部署者:", deployer.address);
    console.log("- 用户1:", user1.address);
    console.log("- 用户2:", user2.address);
    
    // 连接到已部署的合约
    const StakeToken = await ethers.getContractFactory("TestToken");
    const RewardToken = await ethers.getContractFactory("TestToken");
    const StakingContract = await ethers.getContractFactory("StakingContract");
    
    const stakeToken = StakeToken.attach(addresses.stakeToken);
    const rewardToken = RewardToken.attach(addresses.rewardToken);
    const stakingContract = StakingContract.attach(addresses.stakingContract);
    
    // 给测试用户分发一些质押代币
    console.log("\n=== 分发测试代币 ===");
    const transferAmount = ethers.utils.parseEther("1000"); // 1000 STAKE
    
    await stakeToken.transfer(user1.address, transferAmount);
    await stakeToken.transfer(user2.address, transferAmount);
    
    console.log("已向用户1转入:", ethers.utils.formatEther(transferAmount), "STAKE");
    console.log("已向用户2转入:", ethers.utils.formatEther(transferAmount), "STAKE");
    
    // 检查余额
    const user1Balance = await stakeToken.balanceOf(user1.address);
    const user2Balance = await stakeToken.balanceOf(user2.address);
    console.log("用户1 STAKE余额:", ethers.utils.formatEther(user1Balance));
    console.log("用户2 STAKE余额:", ethers.utils.formatEther(user2Balance));
    
    // 用户1质押代币
    console.log("\n=== 用户1质押代币 ===");
    const stakeAmount = ethers.utils.parseEther("500"); // 质押500 STAKE
    
    // 授权质押合约
    await stakeToken.connect(user1).approve(stakingContract.address, stakeAmount);
    console.log("用户1已授权质押合约");
    
    // 执行质押
    await stakingContract.connect(user1).stake(stakeAmount);
    console.log("用户1已质押:", ethers.utils.formatEther(stakeAmount), "STAKE");
    
    // 检查质押状态
    const user1Staked = await stakingContract.balanceOf(user1.address);
    const totalStaked = await stakingContract.totalSupply();
    console.log("用户1质押余额:", ethers.utils.formatEther(user1Staked));
    console.log("总质押量:", ethers.utils.formatEther(totalStaked));
    
    // 等待一段时间让奖励累积
    console.log("\n=== 等待奖励累积 ===");
    console.log("等待10秒让奖励累积...");
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    // 检查累积的奖励
    const earnedRewards = await stakingContract.earned(user1.address);
    console.log("用户1累积奖励:", ethers.utils.formatEther(earnedRewards), "REWARD");
    
    // 用户2也进行质押
    console.log("\n=== 用户2质押代币 ===");
    const user2StakeAmount = ethers.utils.parseEther("300");
    
    await stakeToken.connect(user2).approve(stakingContract.address, user2StakeAmount);
    await stakingContract.connect(user2).stake(user2StakeAmount);
    console.log("用户2已质押:", ethers.utils.formatEther(user2StakeAmount), "STAKE");
    
    // 再等待一段时间
    console.log("\n=== 再次等待奖励累积 ===");
    console.log("等待5秒...");
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // 检查两个用户的奖励
    const user1Earned = await stakingContract.earned(user1.address);
    const user2Earned = await stakingContract.earned(user2.address);
    console.log("用户1累积奖励:", ethers.utils.formatEther(user1Earned), "REWARD");
    console.log("用户2累积奖励:", ethers.utils.formatEther(user2Earned), "REWARD");
    
    // 用户1领取奖励
    console.log("\n=== 用户1领取奖励 ===");
    const user1RewardBefore = await rewardToken.balanceOf(user1.address);
    await stakingContract.connect(user1).getReward();
    const user1RewardAfter = await rewardToken.balanceOf(user1.address);
    const rewardReceived = user1RewardAfter.sub(user1RewardBefore);
    console.log("用户1领取奖励:", ethers.utils.formatEther(rewardReceived), "REWARD");
    
    // 用户1提取部分质押
    console.log("\n=== 用户1提取部分质押 ===");
    const withdrawAmount = ethers.utils.parseEther("200");
    const user1StakeBefore = await stakeToken.balanceOf(user1.address);
    await stakingContract.connect(user1).withdraw(withdrawAmount);
    const user1StakeAfter = await stakeToken.balanceOf(user1.address);
    const stakeWithdrawn = user1StakeAfter.sub(user1StakeBefore);
    console.log("用户1提取质押:", ethers.utils.formatEther(stakeWithdrawn), "STAKE");
    
    // 最终状态检查
    console.log("\n=== 最终状态 ===");
    const finalUser1Staked = await stakingContract.balanceOf(user1.address);
    const finalUser2Staked = await stakingContract.balanceOf(user2.address);
    const finalTotalStaked = await stakingContract.totalSupply();
    
    console.log("用户1剩余质押:", ethers.utils.formatEther(finalUser1Staked), "STAKE");
    console.log("用户2质押余额:", ethers.utils.formatEther(finalUser2Staked), "STAKE");
    console.log("总质押量:", ethers.utils.formatEther(finalTotalStaked), "STAKE");
    
    const finalUser1StakeBalance = await stakeToken.balanceOf(user1.address);
    const finalUser1RewardBalance = await rewardToken.balanceOf(user1.address);
    console.log("用户1 STAKE余额:", ethers.utils.formatEther(finalUser1StakeBalance));
    console.log("用户1 REWARD余额:", ethers.utils.formatEther(finalUser1RewardBalance));
    
    console.log("\n测试完成！");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });